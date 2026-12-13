import assert from 'node:assert/strict';
import test from 'node:test';

import { createGuardedTrayLifecycle } from '../build/desktop/trayLifecycle.js';

const readyMenu = {
  phase: 'ready_for_chat',
  summary: 'Cats is ready.',
  setupCompleteAt: '2026-12-01T00:00:00.000Z',
  actions: [],
  products: [{ id: 'chat', label: 'Open Chat', path: '/chat' }],
};

test('idle snapshots and download progress reuse the tray menu', () => {
  const menus = [];
  const tooltips = [];
  const lifecycle = createGuardedTrayLifecycle({
    applyMenu: (state, locale) => menus.push({ state, locale }),
    applyTooltip: (tooltip) => tooltips.push(tooltip),
    destroy() {},
  });

  for (let i = 0; i < 1_000; i++) lifecycle.update(structuredClone(readyMenu), 'en');
  lifecycle.update({ ...readyMenu, tooltip: 'Cats — Downloading Update… 50%' }, 'en');
  lifecycle.update({ ...readyMenu, tooltip: 'Cats — Downloading Update… 50%' }, 'en');
  assert.deepEqual(menus, [{ state: readyMenu, locale: 'en' }]);
  assert.deepEqual(tooltips, ['Cats', 'Cats — Downloading Update… 50%']);

  const newRoute = { ...readyMenu, products: [{ ...readyMenu.products[0], path: '/chat/new' }] };
  const stop = { ...newRoute, standingGrantsStop: { label: 'Stop actions allowed without asking' } };
  lifecycle.update(newRoute, 'en');
  lifecycle.update(stop, 'en');
  lifecycle.update(newRoute, 'en');
  lifecycle.update(newRoute, 'zh-TW');
  assert.deepEqual(menus.slice(1), [
    { state: newRoute, locale: 'en' },
    { state: stop, locale: 'en' },
    { state: newRoute, locale: 'en' },
    { state: newRoute, locale: 'zh-TW' },
  ]);
  assert.equal(tooltips.at(-1), 'Cats');
});

test('guarded tray lifecycle ignores menu updates after disposal', () => {
  const appliedStates = [];
  const tooltips = [];
  let destroyCalls = 0;
  const lifecycle = createGuardedTrayLifecycle({
    applyMenu(state) {
      appliedStates.push(state);
    },
    applyTooltip: (tooltip) => tooltips.push(tooltip),
    destroy() {
      destroyCalls += 1;
    },
  });

  lifecycle.update(readyMenu, 'en');
  lifecycle.dispose();
  lifecycle.update({ ...readyMenu, lockedLabel: 'Quitting…' }, 'en');
  lifecycle.dispose();

  assert.deepEqual(appliedStates, [readyMenu]);
  assert.deepEqual(tooltips, ['Cats']);
  assert.equal(destroyCalls, 1);
  assert.equal(lifecycle.isDisposed(), true);
});

