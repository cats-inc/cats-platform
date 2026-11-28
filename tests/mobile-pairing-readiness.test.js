import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { hasMobilePairingBundles } from '../build/server/platform/mobile/exportFiles.js';
import { loadConfig } from '../build/server/config.js';
import {
  buildMobilePairingReadiness,
  MOBILE_PAIRING_BIND_OVERRIDE_ENV,
} from '../build/server/shared/mobilePairing.js';
import { createDefaultChatState } from '../build/server/products/chat/state/defaults.js';
import { createAppShell } from '../build/server/products/chat/state/shell.js';

test('mobile pairing readiness separates loopback bind from LAN discovery failures', () => {
  const readiness = buildMobilePairingReadiness({
    enabled: true,
    bundleAvailable: true,
    host: '127.0.0.1',
    port: 8181,
    networkInterfaces: {
      Ethernet: [
        { address: '192.168.1.25', family: 'IPv4', internal: false },
      ],
    },
  });

  assert.equal(readiness.enabled, true);
  assert.equal(readiness.bindHost, '127.0.0.1');
  assert.equal(readiness.bindPort, 8181);
  assert.equal(readiness.bindReachability, 'loopback');
  assert.equal(readiness.canReachFromLan, false);
  assert.equal(readiness.selectedLanIp, null);
  assert.equal(readiness.selectedLanUrl, null);
  assert.equal(readiness.diagnosticManifestUrl, null);
  assert.equal(readiness.noLanCandidateReason, 'loopback_bound');
  assert.equal(readiness.bindOverrideEnv, MOBILE_PAIRING_BIND_OVERRIDE_ENV);
  assert.equal(readiness.pairingUrlStatus, 'phase1_pending');
  assert.equal(readiness.pairingUrl, null);
});

test('mobile pairing readiness selects the first LAN URL for wildcard binds', () => {
  const readiness = buildMobilePairingReadiness({
    enabled: true,
    bundleAvailable: true,
    host: '0.0.0.0',
    port: 8181,
    networkInterfaces: {
      Ethernet: [
        { address: '192.168.1.25', family: 'IPv4', internal: false },
        { address: '10.0.0.8', family: 'IPv4', internal: false },
      ],
      Tailscale: [
        { address: '100.101.102.103', family: 'IPv4', internal: false },
      ],
    },
  });

  assert.equal(readiness.bindReachability, 'all_interfaces');
  assert.equal(readiness.canReachFromLan, true);
  assert.equal(readiness.selectedLanIp, '10.0.0.8');
  assert.equal(readiness.selectedLanUrl, 'http://10.0.0.8:8181');
  assert.equal(readiness.diagnosticManifestUrl, 'http://10.0.0.8:8181/api/mobile/manifest');
  assert.equal(readiness.noLanCandidateReason, null);
  assert.equal(readiness.bindOverrideEnv, null);
  assert.equal(readiness.pairingUrlStatus, 'ready');
  assert.equal(readiness.pairingUrl, 'exp://10.0.0.8:8181');
});

test('a partial Expo export cannot announce a ready pairing URL', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'cats-app-shell-mobile-export-'));
  try {
    const input = {
      enabled: true,
      host: '0.0.0.0',
      port: 8181,
      networkInterfaces: {
        Ethernet: [{ address: '192.168.1.25', family: 'IPv4', internal: false }],
      },
    };
    await writeFile(path.join(root, 'metadata.json'), JSON.stringify({
      fileMetadata: { ios: { bundle: 'ios.hbc' }, android: { bundle: 'android.hbc' } },
    }));
    await writeFile(path.join(root, 'ios.hbc'), 'ios');
    const incomplete = buildMobilePairingReadiness({ ...input, bundleAvailable: await hasMobilePairingBundles(root) });
    assert.equal(incomplete.pairingUrlStatus, 'bundle_unavailable');
    assert.equal(incomplete.pairingUrl, null);

    await writeFile(path.join(root, 'android.hbc'), 'android');
    const complete = buildMobilePairingReadiness({ ...input, bundleAvailable: await hasMobilePairingBundles(root) });
    assert.equal(complete.pairingUrlStatus, 'ready');
    assert.equal(complete.pairingUrl, 'exp://192.168.1.25:8181');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('mobile pairing uses the configured HTTPS tunnel even when the sidecar binds loopback', () => {
  const input = { enabled: true, bundleAvailable: true, host: '127.0.0.1', port: 8181, networkInterfaces: {} };
  const unavailable = buildMobilePairingReadiness(input);
  assert.equal(unavailable.remotePairingUrl, null);
  const remote = buildMobilePairingReadiness({ ...input, remoteOrigin: 'https://cats.example:8443' });
  assert.equal(remote.pairingUrlStatus, 'ready');
  assert.equal(remote.pairingUrl, null);
  assert.equal(remote.remotePairingUrl, 'exps://cats.example:8443');
  assert.equal(buildMobilePairingReadiness({
    ...input, enabled: false, remoteOrigin: 'https://cats.example',
  }).remotePairingUrl, null);
  const missing = buildMobilePairingReadiness({
    ...input, bundleAvailable: false, remoteOrigin: 'https://cats.example',
  });
  assert.equal(missing.pairingUrlStatus, 'bundle_unavailable');
  assert.equal(missing.remotePairingUrl, null);
});

test('mobile pairing can advertise a trusted overlay alongside a separate LAN link', () => {
  const input = {
    enabled: true, bundleAvailable: true, host: '0.0.0.0', port: 8181,
    networkInterfaces: {
      en0: [{ address: '192.168.1.25', family: 'IPv4', internal: false }],
      tailscale0: [{ address: '100.100.100.100', family: 'IPv4', internal: false }],
    },
  };
  const readiness = buildMobilePairingReadiness(input);
  assert.equal(readiness.pairingUrl, 'exp://192.168.1.25:8181');
  assert.equal(readiness.remotePairingUrl, 'exp://100.100.100.100:8181');
  const tunnel = buildMobilePairingReadiness({ ...input, remoteOrigin: 'https://cats.example' });
  assert.equal(tunnel.pairingUrl, readiness.pairingUrl);
  assert.equal(tunnel.remotePairingUrl, 'exps://cats.example');
});

test('mobile pairing readiness ignores macOS utun addresses when selecting the QR URL', () => {
  const readiness = buildMobilePairingReadiness({
    enabled: true,
    bundleAvailable: true,
    host: '0.0.0.0',
    port: 8181,
    platform: 'darwin',
    networkInterfaces: {
      utun4: [
        { address: '100.85.60.127', family: 'IPv4', internal: false },
      ],
      en0: [
        { address: '192.168.1.244', family: 'IPv4', internal: false },
      ],
    },
  });

  assert.equal(readiness.selectedLanIp, '192.168.1.244');
  assert.equal(readiness.selectedLanUrl, 'http://192.168.1.244:8181');
  assert.equal(readiness.diagnosticManifestUrl, 'http://192.168.1.244:8181/api/mobile/manifest');
  assert.equal(readiness.pairingUrl, 'exp://192.168.1.244:8181');
});

test('mobile pairing readiness does not turn non-LAN specific binds into bind override prompts', () => {
  const readiness = buildMobilePairingReadiness({
    enabled: true,
    bundleAvailable: true,
    host: '100.101.102.103',
    port: 8181,
    networkInterfaces: {
      Tailscale: [
        { address: '100.101.102.103', family: 'IPv4', internal: false },
      ],
      Ethernet: [
        { address: '192.168.1.25', family: 'IPv4', internal: false },
      ],
    },
  });

  assert.equal(readiness.bindReachability, 'other_interface');
  assert.equal(readiness.canReachFromLan, false);
  assert.equal(readiness.selectedLanIp, null);
  assert.equal(readiness.noLanCandidateReason, 'bind_host_not_lan_candidate');
  assert.equal(readiness.bindOverrideEnv, null);
});

test('createAppShell publishes mobile pairing readiness in the desktop payload', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'cats-app-shell-mobile-pairing-'));
  const config = loadConfig({
    CATS_PLATFORM_DIR: path.join(root, 'platform'),
    CATS_DESKTOP_MOBILE_PAIRING_ENABLED: 'true',
    CATS_HOST: '127.0.0.1',
    CATS_PORT: '8181',
  });

  const payload = createAppShell(
    config,
    {
      baseUrl: 'http://127.0.0.1:3110',
      reachable: true,
      status: 'ok',
      service: 'cats-runtime',
    },
    createDefaultChatState(),
    new Date('2026-04-30T00:00:00.000Z'),
    {
      setupCompleteAt: null,
      ownerDisplayName: 'Owner',
      ownerAvatarColor: null,
    },
  );

  assert.equal(payload.desktop.mobilePairing.enabled, true);
  assert.equal(payload.desktop.mobilePairing.bindHost, '127.0.0.1');
  assert.equal(payload.desktop.mobilePairing.bindReachability, 'loopback');
  assert.equal(payload.desktop.mobilePairing.noLanCandidateReason, 'loopback_bound');
  assert.equal(payload.desktop.mobilePairing.bindOverrideEnv, MOBILE_PAIRING_BIND_OVERRIDE_ENV);
});
