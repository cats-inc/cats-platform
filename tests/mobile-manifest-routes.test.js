import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { createServer } from '../build/server/app/server/index.js';
import { MemoryChatStore } from '../build/server/products/chat/state/store.js';
import { createTestAuthConfig } from './testUtils.js';

const baseConfig = {
  host: '127.0.0.1',
  port: 8181,
  runtimeBaseUrl: 'http://127.0.0.1:3110',
  runtimeApiKey: '',
  chatStatePath: 'unused-for-tests',
  auth: createTestAuthConfig(),
  mobilePairingEnabled: true,
  mobileBundleRoot: 'unused-for-tests',
};

function createRuntimeStub() {
  return {
    async getHealth() {
      return {
        baseUrl: 'http://127.0.0.1:3110',
        reachable: true,
        status: 'ok',
        service: 'cats-runtime',
      };
    },
    async getProviderConfig() {
      return {};
    },
  };
}

async function seedMobileBundle(root) {
  const iosBundlePath = path.join(root, '_expo', 'static', 'js', 'ios', 'entry-ios.js');
  const androidBundlePath = path.join(root, '_expo', 'static', 'js', 'android', 'entry-android.js');
  const iosAssetPath = path.join(root, 'assets', 'assetioshash');
  const androidAssetPath = path.join(root, 'assets', 'assetandroidhash');

  await mkdir(path.dirname(iosBundlePath), { recursive: true });
  await mkdir(path.dirname(androidBundlePath), { recursive: true });
  await mkdir(path.dirname(iosAssetPath), { recursive: true });
  await writeFile(iosBundlePath, Buffer.from('ios-bundle'));
  await writeFile(androidBundlePath, Buffer.from('android-bundle'));
  await writeFile(iosAssetPath, Buffer.from('ios-asset'));
  await writeFile(androidAssetPath, Buffer.from('android-asset'));
  await writeFile(
    path.join(root, 'metadata.json'),
    `${JSON.stringify({
      version: 0,
      bundler: 'metro',
      fileMetadata: {
        ios: {
          bundle: '_expo\\static\\js\\ios\\entry-ios.js',
          assets: [{ path: 'assets\\assetioshash', ext: 'png' }],
        },
        android: {
          bundle: '_expo\\static\\js\\android\\entry-android.js',
          assets: [{ path: 'assets\\assetandroidhash', ext: 'png' }],
        },
      },
    })}\n`,
    'utf8',
  );
}

async function withServer(configOverrides, callback) {
  const tempRoot = await mkdtemp(path.join(tmpdir(), 'cats-mobile-routes-'));
  const mobileBundleRoot = path.join(tempRoot, 'mobile');
  const chatStatePath = path.join(tempRoot, 'platform', 'state', 'chat-state.local.json');
  const server = createServer({
    shared: {
      config: {
        ...baseConfig,
        ...configOverrides,
        chatStatePath: configOverrides.chatStatePath ?? chatStatePath,
        mobileBundleRoot: configOverrides.mobileBundleRoot ?? mobileBundleRoot,
      },
      runtimeClient: createRuntimeStub(),
      now: () => new Date('2026-04-30T00:00:00.000Z'),
    },
    chat: {
      chatStore: new MemoryChatStore(),
    },
  });

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to resolve test server address');
  }

  try {
    await callback(`http://127.0.0.1:${address.port}`, { mobileBundleRoot });
  } finally {
    server.close();
    await once(server, 'close');
    await rm(tempRoot, { recursive: true, force: true });
  }
}

test('mobile pairing routes are hidden when the feature flag is off', async () => {
  await withServer({ mobilePairingEnabled: false }, async (baseUrl) => {
    const manifest = await fetch(`${baseUrl}/api/mobile/manifest`, {
      headers: { 'expo-platform': 'ios' },
    });
    const expoGoManifest = await fetch(`${baseUrl}/`, {
      headers: {
        accept: 'application/expo+json',
        'expo-platform': 'ios',
      },
    });
    const bundle = await fetch(`${baseUrl}/api/mobile/bundle/ios/entry-ios.js`);

    assert.equal(manifest.status, 404);
    assert.equal(expoGoManifest.status, 404);
    assert.equal(bundle.status, 404);
  });
});

test('release verification requires metadata and each referenced mobile file', async () => {
  const { verifyMobileBuild } = await import('../scripts/check-mobile-build.mjs');
  const root = await mkdtemp(path.join(tmpdir(), 'cats-mobile-build-check-'));
  try {
    const ios = '_expo/static/js/ios/entry.js';
    const android = '_expo/static/js/android/entry.js';
    const asset = 'assets/icon';
    const metadata = {
      fileMetadata: { ios: { bundle: ios, assets: [{ path: 'assets\\icon' }] }, android: { bundle: android, assets: [] } },
    };
    await writeFile(path.join(root, 'metadata.json'), JSON.stringify(metadata));
    await mkdir(path.dirname(path.join(root, ios)), { recursive: true });
    await writeFile(path.join(root, ios), 'ios');
    await mkdir(path.dirname(path.join(root, asset)), { recursive: true });
    await writeFile(path.join(root, asset), 'asset');
    await assert.rejects(verifyMobileBuild(root), { code: 'ENOENT' });
    await writeFile(path.join(root, 'THIRD-PARTY-NOTICES.txt'), 'Notices');
    await assert.rejects(verifyMobileBuild(root), { code: 'ENOENT' });
    await mkdir(path.dirname(path.join(root, android)), { recursive: true });
    await writeFile(path.join(root, android), 'android');
    assert.equal(await verifyMobileBuild(root), 3);
    await rm(path.join(root, 'THIRD-PARTY-NOTICES.txt'));
    await assert.rejects(verifyMobileBuild(root), { code: 'ENOENT' });
    await writeFile(path.join(root, 'THIRD-PARTY-NOTICES.txt'), 'Notices');
    await rm(path.join(root, asset));
    await assert.rejects(verifyMobileBuild(root), { code: 'ENOENT' });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('mobile manifest diagnostics echo Expo headers and request-host asset URLs', async () => {
  await withServer({}, async (baseUrl, { mobileBundleRoot }) => {
    await seedMobileBundle(mobileBundleRoot);

    const manifestResponse = await fetch(`${baseUrl}/api/mobile/manifest`, {
      headers: {
        'expo-platform': 'ios',
        'expo-runtime-version': '58.0.0',
        'expo-protocol-version': '1',
      },
    });
    const manifest = await manifestResponse.json();

    assert.equal(manifestResponse.status, 200);
    assert.equal(manifestResponse.headers.get('cache-control'), 'no-store');
    assert.equal(manifest.schema, 'cats.mobilePairing.diagnostic.v1');
    assert.equal(manifest.generatedAt, '2026-04-30T00:00:00.000Z');
    assert.equal(manifest.platform, 'ios');
    assert.equal(manifest.requestHeaders.expoRuntimeVersion, '58.0.0');
    assert.equal(manifest.bundle.fileName, 'entry-ios.js');
    assert.equal(manifest.bundle.url, `${baseUrl}/api/mobile/bundle/ios/entry-ios.js`);
    assert.equal(manifest.assets[0].url, `${baseUrl}/api/mobile/assets/assetioshash`);

    const bundleResponse = await fetch(manifest.bundle.url);
    assert.equal(bundleResponse.status, 200);
    assert.equal(bundleResponse.headers.get('cache-control'), 'public, max-age=31536000, immutable');
    assert.equal(bundleResponse.headers.get('content-type'), 'application/javascript; charset=utf-8');
    assert.equal(await bundleResponse.text(), 'ios-bundle');

    const assetResponse = await fetch(manifest.assets[0].url);
    assert.equal(assetResponse.status, 200);
    assert.equal(assetResponse.headers.get('cache-control'), 'public, max-age=31536000, immutable');
    assert.equal(assetResponse.headers.get('content-type'), 'image/png');
    assert.equal(await assetResponse.text(), 'ios-asset');
  });
});

test('mobile Expo Go manifest is served at the QR entrypoint', async () => {
  await withServer({}, async (baseUrl, { mobileBundleRoot }) => {
    await seedMobileBundle(mobileBundleRoot);

    const manifestResponse = await fetch(`${baseUrl}/`, {
      headers: {
        accept: 'application/expo+json',
        'expo-platform': 'android',
        'expo-protocol-version': '0',
      },
    });
    const manifest = await manifestResponse.json();

    assert.equal(manifestResponse.status, 200);
    assert.equal(manifestResponse.headers.get('content-type'), 'application/expo+json');
    assert.equal(manifestResponse.headers.get('expo-protocol-version'), '0');
    assert.equal(manifest.runtimeVersion, 'exposdk:58.0.0');
    assert.equal(manifest.launchAsset.key, 'entry-android.js');
    assert.equal(manifest.launchAsset.contentType, 'application/javascript');
    assert.equal(manifest.launchAsset.url, `${baseUrl}/api/mobile/bundle/android/entry-android.js`);
    assert.deepEqual(manifest.assets, [{
      key: 'assetandroidhash',
      fileExtension: '.png',
      contentType: 'image/png',
      url: `${baseUrl}/api/mobile/assets/assetandroidhash`,
    }]);
    assert.equal(manifest.extra.catsDesktopBaseUrl, baseUrl);
    assert.equal(manifest.extra.expoClient.slug, 'cats-mobile');
    assert.equal(manifest.extra.expoClient.extra.catsDesktopBaseUrl, baseUrl);
    assert.equal(manifest.extra.expoGo.debuggerHost, new URL(baseUrl).host);
    assert.equal(manifest.extra.expoGo.mainModuleName, 'node_modules/expo-router/entry');
    assert.equal(manifest.extra.expoGo.developer, undefined);
  });
});

test('mobile Expo asset route serves dev-server style asset requests by hash', async () => {
  await withServer({}, async (baseUrl, { mobileBundleRoot }) => {
    await seedMobileBundle(mobileBundleRoot);

    const response = await fetch(
      `${baseUrl}/assets/node_modules/expo-router/assets/file.png?platform=android&hash=assetandroidhash`,
    );

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'public, max-age=31536000, immutable');
    assert.equal(response.headers.get('content-type'), 'image/png');
    assert.equal(await response.text(), 'android-asset');
  });
});

test('mobile Expo asset route does not intercept normal desktop assets', async () => {
  await withServer({}, async (baseUrl, { mobileBundleRoot }) => {
    await seedMobileBundle(mobileBundleRoot);

    const response = await fetch(`${baseUrl}/assets/app.js`);

    // A prior local web build may serve the desktop SPA fallback with 200.
    // The routing contract is that this is not an Expo asset response.
    assert.notEqual(await response.text(), 'android-asset');
    assert.notEqual(response.headers.get('cache-control'), 'public, max-age=31536000, immutable');
    assert.notEqual(response.headers.get('content-type'), 'image/png');
  });
});

test('plain browser root still serves the desktop renderer', async () => {
  await withServer({}, async (baseUrl, { mobileBundleRoot }) => {
    await seedMobileBundle(mobileBundleRoot);

    const response = await fetch(`${baseUrl}/`, {
      headers: { accept: 'text/html' },
    });

    assert.notEqual(response.headers.get('content-type'), 'application/expo+json');
  });
});

test('mobile manifest diagnostics require an Expo platform header', async () => {
  await withServer({}, async (baseUrl, { mobileBundleRoot }) => {
    await seedMobileBundle(mobileBundleRoot);

    const response = await fetch(`${baseUrl}/api/mobile/manifest`);
    const payload = await response.json();

    assert.equal(response.status, 400);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(payload.error.code, 'unsupported_mobile_platform');
  });
});

test('mobile pairing routes 404 cleanly when the mobile export is absent', async () => {
  await withServer({}, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/mobile/manifest`, {
      headers: { 'expo-platform': 'ios' },
    });
    const payload = await response.json();

    assert.equal(response.status, 404);
    assert.equal(payload.error.code, 'mobile_bundle_not_found');
  });
});
