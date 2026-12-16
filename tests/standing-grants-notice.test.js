import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { setImmediate as flush } from 'node:timers/promises';

import {
  buildStandingGrantsNoticeHtml,
  createStandingGrantsNotice,
  createStandingGrantsWatcher,
  standingGrantsNoticeBounds,
  standingGrantsNoticeText,
} from '../build/desktop/standingGrantsNotice.js';
import { desktopControlNoticeBounds } from '../build/desktop/desktopControlNotice.js';

// ADR-155: the host reads Runtime's grants itself and stops them from the notice, tray and hotkey.

const GRANTED = { version: 1, sessions: [{ sessionId: 'session-1', standingGrants: [
  { category: 'computer_use', until: 'session', grantedAt: '2026-11-16T00:00:00.000Z' },
  { category: 'bogus', until: 'session', grantedAt: '2026-11-16T00:00:00.000Z' }] }] };

function fakeFetch(route) {
  const requests = [];
  const fetch = async (url, init) => {
    const parsed = new URL(url);
    const entry = { origin: parsed.origin, path: parsed.pathname, search: parsed.search, signal: init.signal,
      method: init.method, headers: init.headers, body: init.body };
    requests.push(entry);
    const next = await route(entry);
    if (next instanceof Error) throw next;
    return { ok: next.status >= 200 && next.status < 300, status: next.status, json: async () => next.body };
  };
  return { fetch, requests };
}

function watcher(route, extra = {}) {
  const changes = [];
  const fake = fakeFetch(route);
  const w = createStandingGrantsWatcher({ runtimeBaseUrl: 'http://127.0.0.1:3110', platformBaseUrl: 'http://127.0.0.1:8181',
    desktopKey: 'k'.repeat(40), onChange: (state) => changes.push(state), fetch: fake.fetch, ...extra });
  return { w, changes, requests: fake.requests };
}

const EMPTY = { status: 200, body: { version: 1, sessions: [] } };

async function startWatcher(t, w) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(performance, 'now', () => 0);
  t.after(() => w.dispose());
  w.start();
  await flush();
  return async (ms = 1_500) => { t.mock.timers.tick(ms); await flush(); };
}

test('an empty snapshot waits for a grant, then reads active grants on the normal schedule', async (t) => {
  let wake;
  const { w, requests, changes } = watcher((r) => r.search
    ? new Promise((resolve) => { wake = resolve; }) : EMPTY);
  const tick = await startWatcher(t, w);
  assert.deepEqual(requests.map((r) => r.search), ['']);
  await tick();
  await tick(10_000);
  assert.deepEqual(requests.map((r) => r.search), ['', '?wait=grant'], 'only one read in flight');
  wake({ status: 200, body: GRANTED });
  await flush();
  assert.equal(changes.at(-1).holders[0].sessionId, 'session-1');
  await tick();
  assert.equal(requests[2].search, '');
  assert.deepEqual(w.current().holders, []);
});

test('an older Runtime that ignores wait is paced, and a failed wait retries with a plain read', async (t) => {
  let fail = false;
  let unreadable = 0;
  const { w, requests } = watcher(() => fail ? new Error('down') : EMPTY, { onUnreadable: () => unreadable++ });
  const tick = await startWatcher(t, w);
  await tick();
  await tick(1_499);
  assert.equal(requests.length, 2);
  fail = true;
  await tick(1);
  assert.equal(unreadable, 1);
  fail = false;
  await tick();
  await tick();
  assert.deepEqual(requests.map((r) => r.search), ['', '?wait=grant', '?wait=grant', '', '?wait=grant']);
});

test('Stop interrupts a pending wait and checks for a grant that has just arrived', async (t) => {
  let held = false;
  const { w, requests } = watcher((r) => {
    if (r.search) return new Promise((_, reject) => {
      r.signal.addEventListener('abort', () => reject(r.signal.reason), { once: true });
    });
    if (r.method === 'DELETE') { held = false; return { status: 200, body: { standingGrants: [] } }; }
    if (r.method === 'POST') return { status: 200, body: {} };
    return held ? { status: 200, body: GRANTED } : EMPTY;
  });
  const tick = await startWatcher(t, w);
  await tick();
  held = true;
  const stopped = w.stop();
  assert.equal(requests[1].signal.aborted, true);
  assert.equal(await stopped, true);
  assert.deepEqual(requests.map((r) => r.method), ['GET', 'GET', 'GET', 'DELETE', 'POST', 'GET']);
  assert.deepEqual(w.current().holders, []);
});

test('disposing aborts the pending wait and ignores late replies without rescheduling', async (t) => {
  let wake;
  const { w, requests, changes } = watcher((r) => r.search
    ? new Promise((resolve) => { wake = resolve; }) : EMPTY);
  const tick = await startWatcher(t, w);
  await tick();
  w.dispose();
  assert.equal(requests[1].signal.aborted, true);
  wake({ status: 200, body: GRANTED });
  await flush();
  await tick();
  assert.deepEqual(changes, []);
  assert.equal(requests.length, 2);
});

test('a failing notice or log callback cannot prevent the next update', async (t) => {
  const errors = t.mock.method(console, 'error', () => {});
  let attempts = 0;
  let down = true;
  const { w } = watcher(() => down ? new Error('down') : { status: 200, body: GRANTED }, {
    onUnreadable() { throw new Error('logger unavailable'); },
    onChange() { if (++attempts === 1) throw new Error('window unavailable'); },
  });
  const tick = await startWatcher(t, w);
  down = false;
  await tick();
  await tick();
  assert.equal(attempts, 2);
  assert.equal(errors.mock.callCount(), 2);
});

test('Stop requires a final readable snapshot and does not resume polling after disposal', async () => {
  for (const dispose of [false, true]) {
    let release;
    let response = { status: 200, body: GRANTED };
    const { w, requests } = watcher((r) => {
      if (r.method === 'POST') return new Promise((resolve) => { release = resolve; });
      if (r.method === 'DELETE') { response = EMPTY; return { status: 200, body: { standingGrants: [] } }; }
      return response;
    });
    await w.poll();
    const stopped = w.stop();
    await w.poll();
    assert.deepEqual(w.current().holders, []);
    if (dispose) w.dispose();
    response = new Error('down');
    release({ status: 200, body: {} });
    assert.equal(await stopped, false);
    assert.equal(requests.filter((r) => r.method === 'GET').length, dispose ? 2 : 3);
  }
});

test('the watcher reads Runtime directly, keeps known grants as unconfirmed when a read fails, never clears them', async () => {
  let runtimeUp = true;
  const { w, changes, requests } = watcher((r) => !runtimeUp ? new Error('down') : r.path === '/interactions/grants' ? { status: 200, body: GRANTED } : { status: 404 },
    { runtimeKey: 'runtime-secret' });
  await w.poll();
  assert.deepEqual(changes.at(-1), { holders: [{ sessionId: 'session-1', categories: ['computer_use'] }], unconfirmed: false });
  assert.equal(requests[0].origin, 'http://127.0.0.1:3110');
  assert.equal(requests[0].headers.authorization, 'Bearer runtime-secret');
  runtimeUp = false;
  await w.poll();
  assert.deepEqual(changes.at(-1), { holders: [{ sessionId: 'session-1', categories: ['computer_use'] }], unconfirmed: true });
  assert.equal(changes.length, 2, 'only changes are published');
});

test('Stop revokes in Runtime and cancels through Platform at once; it is confirmed only by Runtime', async () => {
  let held = true;
  const { w, requests } = watcher((r) => {
    if (r.path === '/interactions/grants') return { status: 200, body: held ? GRANTED : { version: 1, sessions: [] } };
    if (r.method === 'DELETE') { held = false; return { status: 200, body: { standingGrants: [] } }; }
    if (r.path === '/api/internal/provider-grants/host-cancel') return { status: 200, body: { channels: ['c'], sessions: 1 } };
    return { status: 500 };
  });
  await w.poll();
  assert.equal(await w.stop(), true);
  const cancel = requests.find((r) => r.path === '/api/internal/provider-grants/host-cancel');
  assert.equal(cancel.headers['x-cats-desktop-auth-key'], 'k'.repeat(40));
  assert.deepEqual(JSON.parse(cancel.body), { sessionIds: ['session-1'] });
  assert.ok(requests.some((r) => r.method === 'DELETE' && r.path === '/sessions/session-1/interactions/grants'));
  assert.equal(requests.some((r) => r.path.endsWith('/cancel') && r.origin.endsWith(':3110')), false, 'Platform cancelled it');
  assert.deepEqual(w.current(), { holders: [], unconfirmed: false });
});

test('Stop falls back to Runtime cancel without Platform, counts 404 as confirmed and reports a refused revoke', async () => {
  let revoke = { status: 404 };
  let held = true;
  const { w, requests } = watcher((r) => {
    if (r.path === '/interactions/grants') return { status: 200, body: held ? GRANTED : { version: 1, sessions: [] } };
    if (r.method === 'DELETE') { if (revoke.status === 404) held = false; return revoke; }
    if (r.path === '/api/internal/provider-grants/host-cancel') return new Error('platform down');
    return { status: 200, body: {} };
  });
  await w.poll();
  assert.equal(await w.stop(), true, 'a session Runtime no longer has holds no grant');
  assert.ok(requests.some((r) => r.method === 'POST' && r.path === '/sessions/session-1/cancel'), 'Runtime cancels instead');
  held = true; revoke = { status: 500 };
  await w.poll();
  assert.equal(await w.stop(), false, 'an unconfirmed revoke is a failed Stop');
  assert.equal(w.current().holders.length, 1);
});

test('the notice says what is allowed, never takes focus, sits above desktop control and only Stops', () => {
  const state = { holders: [{ sessionId: 's', categories: ['computer_use'] }], unconfirmed: false };
  assert.match(standingGrantsNoticeText(state, { hotkey: true, platform: 'win32' }, 'en-US').stop, /Ctrl\+Alt\+Shift\+D/u);
  assert.match(standingGrantsNoticeText(state, { hotkey: true, platform: 'darwin' }, 'en-US').stop, /Cmd\+Option\+Shift\+D/u, 'what macOS owners press');
  assert.match(standingGrantsNoticeText(state, { hotkey: true, stopFailed: true, platform: 'win32' }, 'en-US').trayStop, /not confirmed/u);
  assert.doesNotMatch(standingGrantsNoticeText(state, { hotkey: false }, 'en-US').stop, /Ctrl/u, 'no chord it does not hold');
  assert.match(standingGrantsNoticeText({ ...state, unconfirmed: true }, { hotkey: true }, 'zh-TW').message, /無法確認/u);
  assert.match(standingGrantsNoticeText(state, { hotkey: true, stopFailed: true }, 'en-US').message, /not confirmed/u);
  const html = buildStandingGrantsNoticeHtml(state, { hotkey: true }, 'en-US');
  assert.doesNotMatch(html, /<script/iu);
  const area = { x: 0, y: 0, width: 1920, height: 1040 };
  assert.ok(standingGrantsNoticeBounds(area).y + standingGrantsNoticeBounds(area).height <= desktopControlNoticeBounds(area).y);

  const created = [];
  let stops = 0;
  const notice = createStandingGrantsNotice({
    createWindow(options) {
      const window = new EventEmitter();
      const contents = new EventEmitter();
      Object.assign(window, { options, visible: false, loads: [], destroyed: false,
        webContents: Object.assign(contents, { setWindowOpenHandler() {} }),
        isDestroyed: () => window.destroyed, isVisible: () => window.visible, setAlwaysOnTop(_on, level) { window.level = level; },
        setBounds() {}, loadURL(url) { window.loads.push(url); return Promise.resolve(); },
        showInactive() { window.visible = true; }, show() { throw new Error('never activates'); },
        hide() { window.visible = false; }, destroy() { window.destroyed = true; } });
      created.push(window);
      return window;
    },
    workArea: () => area, locale: () => 'en-US', onStop: () => { stops += 1; },
  });
  notice.update(state, { hotkey: true });
  const [window] = created;
  assert.equal(window.options.focusable, false);
  assert.equal(window.options.webPreferences.javascript, false);
  assert.equal(window.visible, true);
  window.webContents.emit('will-navigate', { preventDefault() {} }, 'cats-stop:');
  assert.equal(stops, 1);
  notice.update({ holders: [], unconfirmed: false }, { hotkey: false, stopFailed: true });
  assert.equal(window.visible, true, 'a failed Stop stays in view');
  notice.update({ holders: [], unconfirmed: false }, { hotkey: false });
  assert.equal(window.visible, false);
});

test('a read failure followed by an empty list clears the unconfirmed state; Stop starts the cancel before revokes finish', async () => {
  let mode = 'granted';
  const { w, changes } = watcher((r) => mode === 'down' ? new Error('restarting')
    : r.path === '/interactions/grants' ? { status: 200, body: mode === 'granted' ? GRANTED : { version: 1, sessions: [] } } : { status: 404 });
  await w.poll();
  mode = 'down'; await w.poll();
  assert.equal(changes.at(-1).unconfirmed, true);
  mode = 'gone'; await w.poll();
  assert.deepEqual(changes.at(-1), { holders: [], unconfirmed: false }, 'Runtime restarted without grants');

  const order = [];
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let held = true;
  const second = watcher(async (r) => {
    if (r.path === '/interactions/grants') return { status: 200, body: held ? GRANTED : { version: 1, sessions: [] } };
    if (r.method === 'DELETE') { order.push('revoke-start'); await gate; held = false; order.push('revoke-end'); return { status: 200, body: {} }; }
    if (r.path === '/api/internal/provider-grants/host-cancel') { order.push('cancel'); return { status: 200, body: {} }; }
    return { status: 500 };
  });
  await second.w.poll();
  const stopping = second.w.stop();
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.deepEqual(order, ['revoke-start', 'cancel'], 'the cancel does not wait for the revoke');
  release();
  assert.equal(await stopping, true);
});
