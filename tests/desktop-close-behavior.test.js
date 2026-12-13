import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { createGuardedTrayLifecycle } from '../build/desktop/trayLifecycle.js';
import { buildDesktopTrayQuittingMenuState } from '../build/desktop/trayMenu.js';

test('desktop host routes window close through the tray only when the system tray preference is enabled', async () => {
  const source = await readFile(
    new URL('../desktop/host/main.ts', import.meta.url),
    'utf8',
  );

  assert.match(source, /systemTrayEnabled: true/u);
  assert.match(source, /function isSystemTrayEnabled\(\)/u);
  assert.match(source, /latestDesktopStartupPreferences\.systemTrayEnabled/u);
  assert.match(source, /window\.on\('close', \(event\) => \{[\s\S]*!shuttingDown && !exitingAfterShutdown && isSystemTrayEnabled\(\) && trayController[\s\S]*hideMainWindowToTray\(\);/u);
});

test('a tray build lets the installer handoff quit instead of hiding the window', async () => {
  const source = await readFile(
    new URL('../desktop/host/main.ts', import.meta.url),
    'utf8',
  );

  // The handoff drain never enters shutdownHost, so shuttingDown stays false
  // while electron-updater calls app.quit(). If the close handler stopped
  // checking exitingAfterShutdown it would veto that quit and strand the
  // process between the old and the new build.
  assert.match(
    source,
    /drainManagedServices: async \(\) => \{[\s\S]*exitingAfterShutdown = true;/u,
  );
  assert.match(
    source,
    /window\.on\('close', \(event\) => \{[\s\S]*!exitingAfterShutdown[\s\S]*hideMainWindowToTray\(\);/u,
  );
});

test('desktop host keeps tray locked while shutdown drains services', async () => {
  const source = await readFile(
    new URL('../desktop/host/main.ts', import.meta.url),
    'utf8',
  );
  const traySource = await readFile(
    new URL('../desktop/host/tray.ts', import.meta.url),
    'utf8',
  );

  assert.match(source, /let shutdownPromise: Promise<void> \| null = null;/u);
  assert.match(source, /let exitingAfterShutdown = false;/u);
  // Snapshot the tray before any disposable subsystem can throw; the whole
  // shutdown sequence then lives inside try/catch/finally so app.exit always runs.
  // The drain itself lives in drainManagedServices because the update installer
  // handoff needs the identical stop-then-force-stop behaviour.
  assert.match(source, /const activeTrayController = trayController;[\s\S]*try \{[\s\S]*voiceCaptureController\?\.dispose\(\);[\s\S]*activeTrayController\?\.updateMenu\(buildDesktopTrayQuittingMenuState\(app\.getLocale\(\)\)\);[\s\S]*await drainManagedServices\(\);[\s\S]*\} catch \(error\) \{[\s\S]*\} finally \{[\s\S]*activeTrayController\?\.dispose\(\);[\s\S]*exitingAfterShutdown = true;[\s\S]*app\.exit\(shutdownExitCode\);/u);
  assert.match(source, /async function drainManagedServices\(\): Promise<\{ timedOut: boolean \}> \{[\s\S]*supervisor\?\.stopAll\(\)/u);
  // Watchdog uses the supervisor's effective per-service budgets; a
  // timeout force-stops children before letting the Electron host exit.
  assert.match(source, /SHUTDOWN_WATCHDOG_BUFFER_MS = 3_000;/u);
  assert.match(source, /supervisor\?\.getGracefulShutdownBudgetMs\(\) \?\? 0\) \+ SHUTDOWN_WATCHDOG_BUFFER_MS/u);
  assert.match(source, /Promise\.race\(\[[\s\S]*drain[\s\S]*waitForShutdownDeadline\(shutdownWatchdogMs\)/u);
  assert.match(source, /shutdown watchdog tripped/u);
  assert.match(source, /await supervisor\?\.forceStopAll\(\);/u);
  // before-quit only releases preventDefault once shutdownHost is past the
  // app.exit() call; everything else funnels back into shutdownHost.
  assert.match(source, /app\.on\('before-quit', \(event\) => \{[\s\S]*if \(!exitingAfterShutdown\) \{[\s\S]*event\.preventDefault\(\);[\s\S]*void shutdownHost\(\);/u);
  assert.match(source, /app\.on\('second-instance', \(\) => \{[\s\S]*if \(shuttingDown\) \{[\s\S]*return;[\s\S]*void showMainWindow\(\);/u);
  assert.match(source, /app\.on\('activate', \(\) => \{[\s\S]*if \(shuttingDown\) \{[\s\S]*return;[\s\S]*void showMainWindow\(\);/u);
  assert.match(source, /canInteract: \(\) => !shuttingDown/u);
  assert.match(traySource, /if \(state\.lockedLabel\) \{[\s\S]*label: state\.lockedLabel,[\s\S]*enabled: false,[\s\S]*\};/u);
  assert.match(traySource, /applyTooltip: \(tooltip\) => tray\.setToolTip\(tooltip\)/u);

  // A shutdown during a download takes over the tooltip immediately.
  const tooltips = [];
  const lifecycle = createGuardedTrayLifecycle({
    applyTooltip: (tooltip) => tooltips.push(tooltip),
    applyMenu() {},
    destroy() {},
  });
  const tooltip = 'Cats — Downloading Update… 50%';
  const quitting = buildDesktopTrayQuittingMenuState('en');
  lifecycle.update({ summary: 'Ready', setupCompleteAt: null, actions: [], products: [], tooltip }, 'en');
  lifecycle.update({ ...quitting, tooltip }, 'en');
  lifecycle.update({ ...quitting, lockedTooltip: undefined, tooltip }, 'en');
  assert.deepEqual(tooltips, [tooltip, 'Cats — quitting', 'Quitting...']);
});

test('the update installer handoff locks the tray, drains, and prepares the exit', async () => {
  const source = await readFile(
    new URL('../desktop/host/main.ts', import.meta.url),
    'utf8',
  );

  // Ordering is the whole point: the tray must stop offering to open Cats
  // before the sidecars go down, the sidecars must be down before the installer
  // is handed control, and the exit must be marked prepared so before-quit does
  // not cancel electron-updater's own quit and run a second drain.
  assert.match(
    source,
    /drainManagedServices: async \(\) => \{[\s\S]*buildDesktopTrayQuittingMenuState\(app\.getLocale\(\)\)[\s\S]*await drainManagedServices\(\);[\s\S]*exitingAfterShutdown = true;/u,
  );
  // A handoff that failed while the process is alive has to undo both, or the
  // app is left running with dead services and a tray that claims it is quitting.
  assert.match(
    source,
    /restartManagedServices: async \(\) => \{[\s\S]*exitingAfterShutdown = false;[\s\S]*await supervisor\?\.startAll\(\);[\s\S]*await syncTrayController\(\);/u,
  );
  // A void return from electron-updater is not proof that app.quit will run.
  // The adapter waits for Electron's non-cancellable quit event, observes
  // updater errors, and bounds a missing terminal event with a watchdog.
  assert.match(
    source,
    /createElectronUpdaterAdapter\(autoUpdater, \{[\s\S]*onQuit: \(listener\) => \{[\s\S]*app\.once\('quit', handleQuit\);[\s\S]*app\.removeListener\('quit', handleQuit\);[\s\S]*onTimeout: \(listener\) => \{[\s\S]*setTimeout\(listener, DESKTOP_INSTALL_HANDOFF_WATCHDOG_MS\);/u,
  );
  // A timeout is ambiguous: the installer may already own the install tree,
  // so the old host exits with sidecars still drained instead of restarting.
  assert.match(
    source,
    /exitAfterUncertainHandoff: async \(\) => \{[\s\S]*app\.exit\(1\);/u,
  );
});
