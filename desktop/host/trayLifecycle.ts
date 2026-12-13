import type { DesktopTrayLocale, DesktopTrayMenuState } from './trayMenu.js';

export interface GuardedTrayLifecycle {
  update(state: DesktopTrayMenuState, locale: DesktopTrayLocale): void;
  dispose(): void;
  isDisposed(): boolean;
}

interface CreateGuardedTrayLifecycleOptions {
  applyMenu: (state: DesktopTrayMenuState, locale: DesktopTrayLocale) => void;
  applyTooltip: (tooltip: string) => void;
  destroy: () => void;
}

export function createGuardedTrayLifecycle(
  options: CreateGuardedTrayLifecycleOptions,
): GuardedTrayLifecycle {
  let disposed = false;
  let currentMenuKey: string | undefined;
  let currentTooltip: string | undefined;

  return {
    update({ tooltip, lockedTooltip, ...menu }, locale) {
      if (disposed) {
        return;
      }

      const nextTooltip = lockedTooltip ?? menu.lockedLabel ?? tooltip ?? 'Cats';
      if (nextTooltip !== currentTooltip) {
        options.applyTooltip(nextTooltip);
        currentTooltip = nextTooltip;
      }

      // Sidecar output can publish identical tray state indefinitely. Electron
      // 41.2.0 retains heap allocations from repeated native menu construction.
      const menuKey = JSON.stringify([locale, menu]);
      if (menuKey !== currentMenuKey) {
        options.applyMenu(menu, locale);
        currentMenuKey = menuKey;
      }
    },
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      options.destroy();
    },
    isDisposed() {
      return disposed;
    },
  };
}
