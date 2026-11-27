#!/usr/bin/env node
// Verify unpacked installer resources, offline App activation and actual Platform startup.
// Usage: node scripts/verify-desktop-app-bundle.mjs --release-root release --expect-lock config/desktop-apps.lock.json
// Alternatively pass --resources <resources-directory>. Uses only a temporary registry;
// does not start provider CLIs, download Apps, or touch the user's installed state.
import assert from 'node:assert/strict';
import { access, mkdtemp, readFile, readdir, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { extractFile } from '@electron/asar';
import { resolveDesktopHostConfig } from '../build/desktop/config.js';
import { buildManagedServiceSpecs } from '../build/desktop/processSupervisor.js';
import { installBundledApps } from '../build/server/platform/apps/packageInstaller.js';
import { FileCatsAppRegistry } from '../build/server/platform/apps/registry.js';
import { readAppRenderer } from '../build/server/platform/apps/renderer.js';
import { verifyPackagedPlatformStartup } from './verify-packaged-platform-startup.mjs';
import { verifyDesktopLicenses } from './verify-desktop-licenses.mjs';
import { verifyWindowsDesktopControlHelperArch, verifyWindowsVoiceHelperArch } from './shared/windows-voice-helper-arch.mjs';

const pins = (apps) => apps.map(({ id, version, sha256 }) => ({ id, version, sha256 }));

export async function verifyDesktopAppBundle(resourcesRoot, expectedLockPath, { releaseReceipt = false } = {}) {
  const root = await mkdtemp(path.join(tmpdir(), 'cats-packaged-app-check-'));
  try {
    const config = resolveDesktopHostConfig({
      env: {}, packaged: true, resourcesPath: path.resolve(resourcesRoot),
      userDataDir: path.join(root, 'desktop'), catsHomeDir: path.join(root, 'cats-home'),
    });
    const [, platform] = buildManagedServiceSpecs(config, {}, process.platform);
    const sdk = await import(pathToFileURL(path.join(config.packageRoot, 'packages/app-sdk/package.js')).href);
    const expected = sdk.parseAppLock(JSON.parse(await readFile(expectedLockPath, 'utf8')));
    const bundledLock = platform.env.CATS_APP_BUNDLE_PATH;
    assert.equal(bundledLock, path.join(config.packageRoot, 'official-apps/bundle.lock.json'));
    assert.equal(config.paths.platformBundledConfigDir, path.join(config.packageRoot, 'config'));
    await access(config.paths.appEntryScript);
    await access(path.join(config.paths.platformBundledConfigDir, 'provider-capability-bootstrap.yaml.example'));
    const bundled = sdk.parseAppLock(JSON.parse(await readFile(bundledLock, 'utf8')));
    const plan = JSON.parse(await readFile(path.join(resourcesRoot, 'desktop-package-plan.json'), 'utf8'));
    assert.deepEqual(pins(bundled.apps), pins(expected.apps), 'Installer must contain the selected exact App set');
    assert.deepEqual(pins(plan.apps ?? []), pins(expected.apps), 'Packaging plan must retain the selected App set');
    if (expected.apps.length > 0) {
      assert.equal(createRequire(pathToFileURL(config.paths.appEntryScript)).resolve('#cats-app-package'),
        path.join(config.packageRoot, 'packages/app-sdk/package.js'), 'Sidecar SDK alias must resolve to its shipped package');
      if (plan.sidecarLayout?.app === 'bundle') {
        const entry = await readFile(config.paths.appEntryScript, 'utf8');
        assert.match(entry, /\bfrom\s+['"]#cats-app-package['"]/u,
          'Bundled sidecar must retain the SDK package import; inlining relocates browser.js');
      }
    }
    assert.ok((await sdk.readBrowserSdk()).includes('getSnapshot'), 'Shipped browser SDK must be readable');
    for (const app of bundled.apps) {
      assert.equal(app.artifact, `${app.id}-${app.version}.catsapp`, 'Startup must use adjacent offline archives');
      sdk.decodeAppPackage(await readFile(path.join(path.dirname(bundledLock), app.artifact)), app);
    }
    // Exercise the same installer invoked before the Platform HTTP server starts.
    // These compiled modules come from this build; bytes and SDK above come from
    // the actual installer resources, including bundled-sidecar builds.
    await installBundledApps(config.paths.appStatePath, bundledLock);
    await installBundledApps(config.paths.appStatePath, bundledLock);
    const registry = new FileCatsAppRegistry({ registryPath: path.join(config.paths.platformDir, 'apps/registry.json') });
    const installed = await registry.listInstalledApps();
    assert.equal(installed.length, expected.apps.length);
    for (const app of installed) {
      assert.equal(app.enabled, true);
      assert.equal(app.installState, 'enabled');
      assert.equal(app.packageSource, 'desktop-bundle');
      assert.ok(app.manifest.contributions.lobbyApps.length > 0);
      assert.ok((await readAppRenderer(app)).html.includes('<head>'));
    }
    const result = { resources: path.resolve(resourcesRoot), apps: pins(bundled.apps), offlineActivation: true };
    if (releaseReceipt) {
      const descriptor = JSON.parse(extractFile(path.join(resourcesRoot, 'app.asar'),
        path.join('build', 'desktop', 'release-descriptor.json')).toString('utf8'));
      assert.equal(descriptor.version, JSON.parse(extractFile(path.join(resourcesRoot, 'app.asar'), 'package.json').toString('utf8')).version);
      result.receipt = { schemaVersion: 1, descriptor, apps: result.apps, offlineActivation: true };
    }
    return result;
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

async function findResources(directory, depth = 0) {
  try {
    await access(path.join(directory, 'desktop-package-plan.json'));
    return [directory];
  } catch { /* Look only through unpacked distribution directories below. */ }
  if (depth >= 6) return [];
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.filter((entry) => entry.isDirectory()
    && !['node_modules', 'app-sidecar', 'cats-runtime'].includes(entry.name))
    .map((entry) => findResources(path.join(directory, entry.name), depth + 1)));
  return nested.flat();
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log('Usage: verify-desktop-app-bundle.mjs (--release-root <directory> | --resources <directory>) --expect-lock <lock> [--require-mobile] [--receipt <json-file>]');
    return;
  }
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === '--require-mobile') {
      options['--require-mobile'] = true;
      continue;
    }
    if (!['--resources', '--release-root', '--expect-lock', '--receipt'].includes(args[index])
      || !args[index + 1] || args[index + 1].startsWith('--')) throw new Error('Invalid verifier arguments. Use --help.');
    options[args[index]] = path.resolve(args[index + 1]);
    index += 1;
  }
  assert.ok(options['--expect-lock'], '--expect-lock is required');
  assert.ok(Boolean(options['--resources']) !== Boolean(options['--release-root']), 'Select resources or release-root');
  const roots = options['--resources'] ? [options['--resources']] : await findResources(options['--release-root']);
  assert.ok(roots.length > 0, 'No unpacked installer resources found');
  let receipt;
  for (const resources of roots) {
    const result = await verifyDesktopAppBundle(resources, options['--expect-lock'], { releaseReceipt: Boolean(options['--receipt']) });
    result.licenses = await verifyDesktopLicenses(resources);
    result.windowsVoiceHelper = await verifyWindowsVoiceHelperArch(resources);
    result.windowsDesktopControlHelper = await verifyWindowsDesktopControlHelperArch(resources);
    result.startup = await verifyPackagedPlatformStartup(resources, {
      requireMobile: options['--require-mobile'] === true,
    });
    if (result.receipt) {
      result.receipt.platformStartup = result.startup.platformStartup;
      result.receipt.runtimeStartup = result.startup.runtimeStartup;
    }
    if (receipt) assert.deepEqual(result.receipt, receipt, 'Unpacked release identities differ');
    receipt = result.receipt;
    console.log(JSON.stringify(result, null, 2));
  }
  if (options['--receipt']) {
    await mkdir(path.dirname(options['--receipt']), { recursive: true });
    await writeFile(options['--receipt'], `${JSON.stringify(receipt, null, 2)}\n`);
  }
}

if (path.resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
