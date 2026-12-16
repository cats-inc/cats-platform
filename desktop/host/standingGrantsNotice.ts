import type { BrowserWindow, BrowserWindowConstructorOptions, Rectangle } from 'electron';

import { normalizeDesktopTrayLocale, type DesktopTrayLocale } from './trayMenu.js';

/**
 * ADR-155 on the Desktop host: while any Runtime session holds a standing grant, a topmost notice
 * that takes no focus says that a cat may act without asking. That notice, the tray and a global
 * hotkey all offer Stop.
 *
 * The host reads grants from Runtime directly, so Stop stays in reach while Platform is down. It
 * also covers sessions Platform no longer references. A failed read keeps what was known, marked
 * unconfirmed, and never clears the notice.
 */

export interface StandingGrantHolder { sessionId: string; categories: string[] }
export interface StandingGrantsState { holders: StandingGrantHolder[]; unconfirmed: boolean }

export const STANDING_GRANTS_STOP_ACCELERATOR = 'CommandOrControl+Alt+Shift+D';
/** What the owner presses: Command and Option on macOS, Ctrl and Alt elsewhere. */
export function standingGrantsStopLabel(platform: string = process.platform): string {
  return platform === 'darwin' ? 'Cmd+Option+Shift+D' : 'Ctrl+Alt+Shift+D';
}
const RUNTIME_GRANTS_PATH = '/interactions/grants';
const PLATFORM_CANCEL_PATH = '/api/internal/provider-grants/host-cancel';
const AUTH_HEADER = 'x-cats-desktop-auth-key';
const STOP_URL = 'cats-stop:';
const NOTICE_WIDTH = 360;
const NOTICE_HEIGHT = 52;
const NOTICE_MARGIN = 16;
const GRANT_CATEGORIES = new Set(['computer_use', 'command', 'file']);

function parseHolders(body: unknown): StandingGrantHolder[] {
  const rows = (body as { sessions?: unknown } | null)?.sessions;
  if (!Array.isArray(rows)) throw new Error('Runtime grants answer is malformed.');
  return rows.flatMap((row) => {
    const sessionId = typeof row?.sessionId === 'string' ? row.sessionId.slice(0, 200) : '';
    const grants: unknown[] = Array.isArray(row?.standingGrants) ? row.standingGrants : [];
    const categories = [...new Set(grants.flatMap((grant) => {
      const category = (grant as { category?: unknown } | null)?.category;
      return typeof category === 'string' && GRANT_CATEGORIES.has(category) ? [category] : [];
    }))];
    return sessionId && categories.length ? [{ sessionId, categories }] : [];
  });
}

/** Polls Runtime for every session holding a grant, and runs Stop for all of them. */
export function createStandingGrantsWatcher(options: {
  runtimeBaseUrl: string;
  /** Runtime's key, only when the environment sets one. */
  runtimeKey?: string;
  platformBaseUrl: string;
  desktopKey: string;
  onChange(state: StandingGrantsState): void;
  /** Called once when Runtime's grants cannot be read and none are known, so the absence is logged. */
  onUnreadable?(): void;
  intervalMs?: number;
  fetch?: typeof fetch;
}) {
  const fetchImpl = options.fetch ?? fetch;
  let state: StandingGrantsState = { holders: [], unconfirmed: false };
  let last = JSON.stringify(state);
  let timer: NodeJS.Timeout | null = null;
  let polling: Promise<void> | null = null;
  let pendingRead: AbortController | undefined;
  let generation = 0;
  let started = false;
  let reportedUnreadable = false;

  const publish = (next: StandingGrantsState) => {
    const serialized = JSON.stringify(next);
    state = next;
    if (serialized === last) return;
    // A failed notice update must not stop monitoring or suppress the next attempt.
    try {
      options.onChange(next);
      last = serialized;
    } catch {
      last = '';
      console.error('[desktop] Could not update the standing grants notice.');
    }
  };
  const runtime = (path: string, method: 'GET' | 'POST' | 'DELETE', signal = AbortSignal.timeout(3_000)) => fetchImpl(new URL(path, options.runtimeBaseUrl), {
    method, redirect: 'error', signal, cache: 'no-store',
    headers: options.runtimeKey ? { authorization: `Bearer ${options.runtimeKey}` } : {},
  });

  /** One read at a time; a caller that needs a read started after now uses `freshPoll`. */
  function poll(waitIfEmpty = false): Promise<void> {
    if (polling) return polling;
    const read = new AbortController();
    pendingRead = read;
    const wait = waitIfEmpty && !state.holders.length && !reportedUnreadable;
    polling = (async () => {
      try {
        const response = await runtime(RUNTIME_GRANTS_PATH + (wait ? '?wait=grant' : ''), 'GET',
          AbortSignal.any([read.signal, AbortSignal.timeout(wait ? 28_000 : 3_000)]));
        if (!response.ok) throw new Error(`Runtime grants answered ${response.status}`);
        const holders = parseHolders(await response.json());
        if (read.signal.aborted) return;
        publish({ holders, unconfirmed: false });
        reportedUnreadable = false;
      } catch {
        if (read.signal.aborted) return;
        // Unknown is not "none": keep what was shown, and say it is unconfirmed.
        publish({ holders: state.holders, unconfirmed: state.holders.length > 0 });
        if (!state.holders.length && !reportedUnreadable) {
          reportedUnreadable = true;
          try { options.onUnreadable?.(); }
          catch { console.error('[desktop] Could not report unreadable standing grants.'); }
        }
      }
    })().finally(() => { polling = null; pendingRead = undefined; });
    return polling;
  }
  async function freshPoll(): Promise<void> {
    const run = generation;
    pendingRead?.abort();
    await polling?.catch(() => undefined);
    if (run === generation) await poll();
  }

  // A new Runtime wakes the idle request on the first grant. A Runtime that
  // answers immediately still gets at most one automatic read per interval.
  async function cycle(run: number, waitIfEmpty: boolean) {
    const begin = performance.now();
    await poll(waitIfEmpty);
    if (run !== generation) return;
    const delay = Math.max(0, (options.intervalMs ?? 1_500) - (performance.now() - begin));
    timer = setTimeout(() => { void cycle(run, true); }, delay);
    timer.unref();
  }

  /**
   * Revokes every held grant in Runtime and cancels the running turns at the same time. Platform
   * cancels its conversations' turns so they end as stopped. If Platform does not answer, Runtime
   * cancels the sessions instead. Returns whether Runtime confirmed every revoke; 404 counts.
   */
  async function stop(): Promise<boolean> {
    const run = generation;
    if (!state.holders.length) await freshPoll();
    if (run !== generation) return false;
    const sessionIds = state.holders.map((holder) => holder.sessionId);
    if (!sessionIds.length) return !reportedUnreadable && !state.unconfirmed;
    const revoke = Promise.all(sessionIds.map(async (id) => {
      try {
        const response = await runtime(`/sessions/${encodeURIComponent(id)}/interactions/grants`, 'DELETE');
        if (response.status === 404) return true;
        if (!response.ok) return false;
        const body = await response.json() as { standingGrants?: unknown[] };
        return !body.standingGrants?.length;
      } catch { return false; }
    }));
    const cancel = (async () => {
      try {
        const response = await fetchImpl(new URL(PLATFORM_CANCEL_PATH, options.platformBaseUrl), {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(3_000),
          headers: { [AUTH_HEADER]: options.desktopKey, 'content-type': 'application/json' },
          body: JSON.stringify({ sessionIds }),
        });
        if (!response.ok) throw new Error(`Platform answered ${response.status}`);
      } catch {
        await Promise.allSettled(sessionIds.map((id) => runtime(`/sessions/${encodeURIComponent(id)}/cancel`, 'POST')));
      }
    })();
    const [confirmed] = await Promise.all([revoke, cancel]);
    if (run !== generation) return false;
    await freshPoll();
    // Confirmed by Runtime: every revoke answered, and a read after them lists none of the stopped sessions.
    return run === generation && confirmed.every(Boolean) && !reportedUnreadable && !state.unconfirmed
      && !state.holders.some((holder) => sessionIds.includes(holder.sessionId));
  }

  return {
    poll,
    freshPoll,
    stop,
    current: () => state,
    start() {
      if (started) return;
      started = true;
      void cycle(++generation, false);
    },
    dispose() {
      started = false;
      generation++;
      pendingRead?.abort();
      if (timer) clearTimeout(timer);
      timer = null;
    },
  };
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/gu, (char) => `&#${char.charCodeAt(0)};`);

export function standingGrantsNoticeText(state: StandingGrantsState, options: { hotkey: boolean; stopFailed?: boolean; platform?: string },
  localeInput?: string | null) {
  const locale: DesktopTrayLocale = normalizeDesktopTrayLocale(localeInput);
  const zh = locale === 'zh-TW';
  const hotkey = options.hotkey ? standingGrantsStopLabel(options.platform) : null;
  const message = options.stopFailed
    ? (zh ? '停止沒有得到確認，授權可能仍然有效' : 'Stop was not confirmed; grants may still be in force')
    : state.unconfirmed
      ? (zh ? '無法確認授權狀態，可能仍有免詢問的動作' : 'Cannot confirm grants; a cat may still act without asking')
      : (zh ? '有 Cat 可以不詢問就動作' : 'A cat may act without asking');
  return {
    message,
    stop: hotkey ? (zh ? `停止（${hotkey}）` : `Stop (${hotkey})`) : (zh ? '停止' : 'Stop'),
    trayStop: options.stopFailed
      ? (zh ? `停止沒有得到確認，再停止一次${hotkey ? `（${hotkey}）` : ''}` : `Stop not confirmed — stop again${hotkey ? ` (${hotkey})` : ''}`)
      : zh ? `停止免詢問的動作${hotkey ? `（${hotkey}）` : ''}` : `Stop actions allowed without asking${hotkey ? ` (${hotkey})` : ''}`,
    tooltip: zh ? 'Cats — 有免詢問的動作' : 'Cats — actions allowed without asking',
  };
}

/** Static markup with no script: the only interaction is the Stop link the host intercepts. */
export function buildStandingGrantsNoticeHtml(state: StandingGrantsState, options: { hotkey: boolean; stopFailed?: boolean },
  localeInput?: string | null): string {
  const text = standingGrantsNoticeText(state, options, localeInput);
  return '<!doctype html><html><head><meta charset="utf-8">'
    + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">'
    + '<style>html,body{margin:0;height:100%;overflow:hidden}body{display:flex;align-items:center;gap:12px;'
    + 'padding:0 14px;box-sizing:border-box;background:#8a4b00;color:#fff;font:600 13px/1.3 "Segoe UI",system-ui,sans-serif;'
    + 'border:1px solid #5c3200;user-select:none}span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + 'a{color:#8a4b00;background:#fff;border-radius:4px;padding:5px 12px;text-decoration:none;white-space:nowrap}</style></head>'
    + `<body><span>${escapeHtml(text.message)}</span><a href="${STOP_URL}">${escapeHtml(text.stop)}</a></body></html>`;
}

/** Above SPEC-133's desktop-control notice, so both can show at once. */
export function standingGrantsNoticeBounds(workArea: Rectangle): Rectangle {
  return {
    x: workArea.x + workArea.width - NOTICE_WIDTH - NOTICE_MARGIN,
    y: workArea.y + workArea.height - 2 * (NOTICE_HEIGHT + NOTICE_MARGIN),
    width: NOTICE_WIDTH,
    height: NOTICE_HEIGHT,
  };
}

export function createStandingGrantsNotice(options: {
  createWindow(options: BrowserWindowConstructorOptions): BrowserWindow;
  workArea(): Rectangle;
  locale(): string;
  onStop(): void;
}) {
  let window: BrowserWindow | null = null;
  let shown = '';

  function ensureWindow(): BrowserWindow {
    if (window && !window.isDestroyed()) return window;
    const created = options.createWindow({
      ...standingGrantsNoticeBounds(options.workArea()),
      show: false, frame: false, resizable: false, movable: false, minimizable: false, maximizable: false,
      fullscreenable: false, skipTaskbar: true, focusable: false, alwaysOnTop: true, hasShadow: true,
      title: 'Cats standing grants',
      webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, javascript: false, spellcheck: false },
    });
    created.setAlwaysOnTop(true, 'screen-saver');
    created.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    created.webContents.on('will-navigate', (event, url) => {
      event.preventDefault();
      if (url === STOP_URL) options.onStop();
    });
    created.on('closed', () => { if (window === created) { window = null; shown = ''; } });
    window = created;
    return created;
  }

  return {
    update(state: StandingGrantsState, notice: { hotkey: boolean; stopFailed?: boolean }) {
      if (!state.holders.length && !notice.stopFailed) {
        if (window && !window.isDestroyed()) window.hide();
        shown = '';
        return;
      }
      const html = buildStandingGrantsNoticeHtml(state, notice, options.locale());
      const target = ensureWindow();
      target.setBounds(standingGrantsNoticeBounds(options.workArea()));
      if (html !== shown) {
        shown = html;
        void target.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
      }
      if (!target.isVisible()) target.showInactive();
    },
    dispose() {
      if (window && !window.isDestroyed()) window.destroy();
      window = null;
    },
  };
}
