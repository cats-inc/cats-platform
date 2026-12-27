import { resetTestDom } from './helpers/installDomBeforeReact.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { CatImagePolicyCard } from '../src/app/renderer/entities/companion/CatImagePolicyCard.tsx';
import { CatImageAttachment } from '../src/products/shared/renderer/components/conversation-view/CatImageAttachment.tsx';
import { I18nProvider } from '../src/app/renderer/i18n/index.ts';

const id = '12345678-1234-1234-1234-123456789abc';
const initial = { policy: null, ready: true, requiresBindingConfirmation: false, budget: null, jobs: [], bindings: [{ id: 'cat-bot', name: 'owner_cat_bot', linked: true }],
  capabilities: { schemaVersion: 2, revision: 'r1', maxPromptLength: 2000, maxImageBytes: 8388608,
    targets: [{ id: 'grok/native', provider: 'grok', instanceLabel: 'native', availability: 'available' }],
    profiles: [{ id: 'grok-generate', revision: 1, operation: 'image.generate', targetIds: ['grok/native'],
      agentConfigs: [{ id: 'grok-agent', model: 'grok-test', effort: 'xhigh' }], inputs: { min: 0, max: 0 }, aspectRatio: { mode: 'native', options: ['1:1'] } }] } };
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json' } });

test('owner explicitly enables finite image permission and gets save feedback only in Toast', async t => {
  const originalFetch = globalThis.fetch; const writes: Array<Record<string, unknown>> = [];
  globalThis.fetch = (async (_url, input) => {
    if (input?.method === 'PUT') { const policy = JSON.parse(String(input.body)); writes.push(policy); return json({ ...initial, policy: { ...policy, revision: 1 } }); }
    return json(initial);
  }) as typeof fetch;
  t.after(() => { cleanup(); globalThis.fetch = originalFetch; resetTestDom(); });
  const view = render(<I18nProvider locale="en"><CatImagePolicyCard catId="cat-one" /></I18nProvider>);
  await waitFor(() => view.getByLabelText('Allow image generation'));
  assert.ok(view.getByText(/Image generation is available at any hour/));
  assert.equal(view.container.querySelector('input[type="time"]'), null);
  assert.equal(view.queryByText('Proactive image hours'), null);
  assert.equal((view.getByLabelText('Allow image generation') as HTMLInputElement).checked, false);
  assert.equal((view.getByLabelText('Allow occasional images from this Cat') as HTMLInputElement).checked, false);
  fireEvent.click(view.getByLabelText('Allow image generation'));
  fireEvent.click(view.getByLabelText('Allow occasional images from this Cat'));
  fireEvent.change(view.getByLabelText('Generation attempts per day'), { target: { value: '2' } });
  fireEvent.click(view.getByRole('button', { name: 'Save permission' }));
  await waitFor(() => assert.equal(writes.length, 1));
  assert.equal(writes[0]!.enabled, true); assert.equal(writes[0]!.proactive, true); assert.equal(writes[0]!.dailyLimit, 2);
  assert.equal(writes[0]!.totalLimit, 10); assert.equal(writes[0]!.minIntervalMinutes, 60); assert.equal(writes[0]!.bindingId, 'cat-bot');
  assert.equal('ownerActorId' in writes[0]!, false); assert.equal('accountId' in writes[0]!, false);
  assert.equal('windowStart' in writes[0]!, false); assert.equal('windowEnd' in writes[0]!, false);
  await waitFor(() => assert.match(view.container.querySelector('.toast')?.textContent ?? '', /Image permission saved/));
  assert.equal(view.container.querySelectorAll('.companionFormRow .toast').length, 0);
});

test('a stale Telegram grant can be explicitly saved again without changing its fields', async t => {
  const originalFetch = globalThis.fetch;
  const policy = { revision: 3, enabled: true, manual: true, proactive: true, targetId: 'grok/native',
    profileId: 'grok-generate', profileRevision: '1', agentConfigId: 'grok-agent', bindingId: 'cat-bot',
    dailyLimit: 2, totalLimit: 10, minIntervalMinutes: 60, timeZone: 'UTC', windowStart: '07:00',
    windowEnd: '22:00', expiresAt: '2030-01-01T00:00:00.000Z' };
  const { windowStart: _oldStart, windowEnd: _oldEnd, ...currentSettings } = policy;
  let confirmed = false;
  globalThis.fetch = (async (_url, input) => {
    if (input?.method === 'PUT') {
      assert.deepEqual(JSON.parse(String(input.body)), currentSettings);
      confirmed = true;
    }
    return json({ ...initial, policy, requiresBindingConfirmation: !confirmed });
  }) as typeof fetch;
  t.after(() => { cleanup(); globalThis.fetch = originalFetch; resetTestDom(); });
  const view = render(<I18nProvider locale="en"><CatImagePolicyCard catId="cat-one" /></I18nProvider>);
  await waitFor(() => view.getByText(/The Telegram link changed/));
  const save = view.getByRole('button', { name: 'Save permission' }) as HTMLButtonElement;
  assert.equal(save.disabled, false);
  assert.equal(confirmed, false, 'loading the stale policy must never reauthorize it');
  fireEvent.click(save);
  await waitFor(() => assert.equal(confirmed, true));
  await waitFor(() => assert.equal(view.queryByText(/The Telegram link changed/), null));
  await waitFor(() => assert.match(view.container.querySelector('.toast')?.textContent ?? '', /Image permission saved/));
});

const upgradedPolicy = { revision: 3, enabled: true, manual: true, proactive: true, targetId: 'grok/native',
  profileId: 'grok-generate', profileRevision: '1', agentConfigId: 'grok-agent', bindingId: 'cat-bot',
  dailyLimit: 2, totalLimit: 10, minIntervalMinutes: 60, timeZone: 'UTC', expiresAt: '2030-01-01T00:00:00.000Z' };
const upgradedCapabilities = { ...initial.capabilities, revision: 'r2', profiles: [{ ...initial.capabilities.profiles[0]!, revision: 2,
  agentConfigs: [{ id: 'grok-agent-2', model: 'grok-next', effort: 'high' }] }] };

test('a permission for a replaced image model is renewed only by the owner, even with a single provider', async t => {
  const originalFetch = globalThis.fetch; const writes: Array<Record<string, unknown>> = [];
  let policy = upgradedPolicy;
  globalThis.fetch = (async (_url, input) => {
    if (input?.method === 'PUT') {
      const saved = JSON.parse(String(input.body)); writes.push(saved); policy = { ...saved, revision: 4 };
    }
    return json({ ...initial, policy, capabilities: upgradedCapabilities });
  }) as typeof fetch;
  t.after(() => { cleanup(); globalThis.fetch = originalFetch; resetTestDom(); });
  const view = render(<I18nProvider locale="en"><CatImagePolicyCard catId="cat-one" /></I18nProvider>);
  await waitFor(() => view.getByText(/This provider’s image model settings changed/));
  assert.ok(view.getByRole('option', { name: 'grok/native · grok-next' }));
  const save = view.getByRole('button', { name: 'Save permission' }) as HTMLButtonElement;
  assert.equal(save.disabled, false);
  assert.deepEqual(writes, [], 'loading the card must never renew the permission');
  fireEvent.click(save);
  await waitFor(() => assert.deepEqual(writes, [{ ...upgradedPolicy, profileRevision: '2', agentConfigId: 'grok-agent-2' }]));
  await waitFor(() => assert.equal(view.queryByText(/This provider’s image model settings changed/), null));
  assert.equal((view.getByRole('button', { name: 'Save permission' }) as HTMLButtonElement).disabled, true);
});

test('an edit made before the provider list arrives still saves the offered image model', async t => {
  const originalFetch = globalThis.fetch; const originalInterval = globalThis.setInterval;
  const writes: Array<Record<string, unknown>> = []; let capabilities: typeof upgradedCapabilities | null = null;
  let poll: (() => void) | undefined;
  globalThis.setInterval = ((run: () => void, delay: number, ...rest: unknown[]) => {
    if (delay === 10000) { poll = run; return 0; }
    return originalInterval(run, delay, ...rest);
  }) as typeof setInterval;
  globalThis.fetch = (async (_url, input) => {
    if (input?.method === 'PUT') writes.push(JSON.parse(String(input.body)));
    return json({ ...initial, policy: upgradedPolicy, capabilities });
  }) as typeof fetch;
  t.after(() => { cleanup(); globalThis.fetch = originalFetch; globalThis.setInterval = originalInterval; resetTestDom(); });
  const view = render(<I18nProvider locale="en"><CatImagePolicyCard catId="cat-one" /></I18nProvider>);
  await waitFor(() => view.getByLabelText('Generation attempts per day'));
  fireEvent.change(view.getByLabelText('Generation attempts per day'), { target: { value: '5' } });
  capabilities = upgradedCapabilities; poll!();
  await waitFor(() => view.getByText(/This provider’s image model settings changed/));
  fireEvent.click(view.getByRole('button', { name: 'Save permission' }));
  await waitFor(() => assert.deepEqual(writes, [{ ...upgradedPolicy, dailyLimit: 5, profileRevision: '2', agentConfigId: 'grok-agent-2' }]));
});

test('an uncertain delivery needs owner confirmation and retries only the original image ID', async t => {
  const originalFetch = globalThis.fetch; const originalConfirm = window.confirm;
  const posts: string[] = []; let confirm = false;
  const status = { ...initial, jobs: [{ id, prompt: 'A friendly morning cat', status: 'succeeded', delivery: { status: 'uncertain' } }] };
  globalThis.fetch = (async (url, input) => { if (input?.method === 'POST') posts.push(String(url)); return json(status); }) as typeof fetch;
  window.confirm = () => confirm;
  t.after(() => { cleanup(); globalThis.fetch = originalFetch; window.confirm = originalConfirm; resetTestDom(); });
  const view = render(<I18nProvider locale="en"><CatImagePolicyCard catId="cat-one" /></I18nProvider>);
  await waitFor(() => view.getByRole('button', { name: 'Resend this image' }));
  fireEvent.click(view.getByRole('button', { name: 'Resend this image' })); assert.deepEqual(posts, []);
  confirm = true; fireEvent.click(view.getByRole('button', { name: 'Resend this image' }));
  await waitFor(() => assert.deepEqual(posts, [`/api/cats/cat-one/images/${id}/retry`]));
  await waitFor(() => assert.match(view.container.querySelector('.toast')?.textContent ?? '', /original image is queued/));
});

test('a managed Cat image renders its authorized same-origin asset and rejects arbitrary attachment paths', t => {
  t.after(() => { cleanup(); resetTestDom(); });
  const attachment = { schemaVersion: 1, catId: 'cat-one', jobId: id, sha256: 'a'.repeat(64), mimeType: 'image/png', width: 1024, height: 1024 };
  const view = render(<I18nProvider locale="zh-TW"><CatImageAttachment metadata={{ catImageAttachment: attachment }} /></I18nProvider>);
  const image = view.getByRole('img', { name: 'Cat 為你製作的圖片' });
  assert.equal(image.getAttribute('src'), `/api/cats/cat-one/images/${id}/image`);
  view.rerender(<CatImageAttachment metadata={{ catImageAttachment: { ...attachment, catId: 'https://external.invalid/pixel' } }} />);
  assert.equal(view.queryByRole('img'), null);
});

test('stopping an uncertain delivery asks the owner and keeps the previous outcome unknown', async t => {
  const originalFetch = globalThis.fetch; const originalConfirm = window.confirm;
  let stopped = false;
  globalThis.fetch = (async (url, input) => {
    if (input?.method === 'POST') { assert.equal(String(url), `/api/cats/cat-one/images/${id}/cancel`); stopped = true; }
    return json({ ...initial, jobs: [{ id, prompt: 'Morning cat', status: 'succeeded',
      delivery: { status: 'uncertain', ...(stopped ? { abandonedAt: '2026-10-23T08:00:00Z' } : {}) } }] });
  }) as typeof fetch;
  window.confirm = () => true;
  t.after(() => { cleanup(); globalThis.fetch = originalFetch; window.confirm = originalConfirm; resetTestDom(); });
  const view = render(<I18nProvider locale="en"><CatImagePolicyCard catId="cat-one" /></I18nProvider>);
  await waitFor(() => view.getByRole('button', { name: 'Stop delivery' }));
  fireEvent.click(view.getByRole('button', { name: 'Stop delivery' }));
  await waitFor(() => assert.equal(stopped, true));
  await waitFor(() => view.getByText(/Sending stopped · past delivery outcome unknown/));
  assert.equal(view.queryByRole('button', { name: 'Stop delivery' }), null);
});
