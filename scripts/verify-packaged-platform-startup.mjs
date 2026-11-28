#!/usr/bin/env node
// Start the shipped Platform in an isolated copy, outside checkout dependencies.
// Usage: node scripts/verify-packaged-platform-startup.mjs --resources <directory>
// Uses temporary state and loopback ports. Checks the real shipped Runtime,
// then Platform with an unavailable Runtime fixture. Does not run inference.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, cp, mkdir, mkdtemp, readFile, realpath, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyMobileBuild } from './check-mobile-build.mjs';

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return server.address().port;
}

async function verifyPackagedRuntimeStartup(resourcesRoot, root, env, {
  command, timeoutMs, shutdownTimeoutMs,
}) {
  const runtimeRoot = path.join(root, 'cats-runtime');
  await cp(path.join(resourcesRoot, 'cats-runtime'), runtimeRoot, { recursive: true });
  const version = JSON.parse(await readFile(path.join(runtimeRoot, 'package.json'), 'utf8')).version;
  const reservation = createServer();
  const port = await listen(reservation);
  await new Promise((resolve) => reservation.close(resolve));
  const child = spawn(command, [path.join(runtimeRoot, 'build/runtime/index.js'),
    '--startup-mode=app-managed', '--managed-by=cats-packaging-check', '--ready-output=json',
    '--host=127.0.0.1', `--port=${port}`], {
    cwd: root, env: { ...env, CATS_RUNTIME_PACKAGE_ROOT: runtimeRoot },
    windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'],
  });
  const closed = new Promise((resolve) => child.once('close', resolve));
  let output = '';
  let timer;
  try {
    const ready = await new Promise((resolve, reject) => {
      let pending = '';
      child.once('error', reject);
      child.stderr.on('data', (chunk) => { output = (output + chunk).slice(-32_768); });
      child.stdout.on('data', (chunk) => {
        output = (output + chunk).slice(-32_768);
        pending += chunk;
        const lines = pending.split(/\r?\n/);
        pending = lines.pop().slice(-32_768);
        for (const line of lines) {
          try {
            const event = JSON.parse(line);
            if (event.event === 'runtime.ready' && event.service === 'cats-runtime' && event.ready === true) resolve(event);
          } catch { /* Other startup diagnostics are not readiness. */ }
        }
      });
      child.once('close', (code) => reject(new Error(`Packaged Runtime exited before readiness (${code}):\n${output}`)));
      timer = setTimeout(() => reject(new Error(`Packaged Runtime readiness timed out:\n${output}`)), timeoutMs);
    });
    clearTimeout(timer);
    assert.equal(ready.pid, child.pid);
    assert.equal(ready.version, version);
    const response = await fetch(`http://127.0.0.1:${port}/health`, { signal: AbortSignal.timeout(5_000) });
    assert.equal(response.status, 200, `Packaged Runtime health failed:\n${output}`);
    const health = await response.json();
    assert.equal(health.service, 'cats-runtime');
    assert.equal(health.startup.pid, child.pid);
    assert.equal(health.version, version);
    return true;
  } finally {
    clearTimeout(timer);
    if (child.exitCode === null && child.signalCode === null) {
      child.stdin.end();
      const stop = setTimeout(() => child.kill('SIGKILL'), shutdownTimeoutMs);
      await closed;
      clearTimeout(stop);
    }
    await closed;
  }
}

async function verifyExpoGoPairing(origin) {
  const lock = JSON.parse(await readFile(new URL('../mobile/package-lock.json', import.meta.url), 'utf8'));
  const expoMajor = lock.packages['node_modules/expo'].version.split('.')[0];
  const sdkVersion = `${expoMajor}.0.0`;
  for (const platform of ['ios', 'android']) {
    const response = await fetch(origin, {
      headers: { accept: 'application/expo+json', 'expo-platform': platform },
      signal: AbortSignal.timeout(5_000),
    });
    assert.equal(response.status, 200, `Packaged Expo Go manifest for ${platform}: HTTP ${response.status}`);
    assert.match(response.headers.get('content-type') ?? '', /^application\/expo\+json/u);
    const manifest = await response.json();
    assert.equal(manifest.runtimeVersion, `exposdk:${sdkVersion}`);
    assert.equal(manifest.extra.expoClient.sdkVersion, sdkVersion);
    assert.equal(manifest.extra.expoGo.developer, undefined);
    assert.equal(manifest.extra.catsDesktopBaseUrl, origin);
    const bundleUrl = new URL(manifest.launchAsset.url);
    assert.equal(bundleUrl.origin, origin);
    assert.ok(bundleUrl.pathname.startsWith(`/api/mobile/bundle/${platform}/`));
    const bundle = await fetch(bundleUrl, { signal: AbortSignal.timeout(5_000) });
    assert.equal(bundle.status, 200, `Packaged Expo Go bundle for ${platform}: HTTP ${bundle.status}`);
    assert.ok(bundleUrl.pathname.endsWith('.js'), 'Expo Go requires a self-hosted JavaScript bundle');
    const bundleBytes = Buffer.from(await bundle.arrayBuffer());
    assert.ok(bundleBytes.length > 0);
    assert.notEqual(bundleBytes.subarray(0, 8).toString('hex'), 'c61fbc03c103191f',
      'Expo Go rejects self-hosted Hermes bytecode');
    assert.ok(manifest.assets.length > 0, `Packaged Expo Go manifest for ${platform} has no assets`);
    for (const asset of manifest.assets) {
      const url = new URL(asset.url);
      assert.equal(url.origin, origin);
      assert.equal(url.pathname, `/api/mobile/assets/${encodeURIComponent(asset.key)}`);
      const download = await fetch(url, { signal: AbortSignal.timeout(5_000) });
      assert.equal(download.status, 200, `Packaged Expo Go asset ${asset.key}: HTTP ${download.status}`);
      assert.ok((await download.arrayBuffer()).byteLength > 0);
    }
  }
}

export async function verifyPackagedPlatformStartup(resourcesRoot, {
  command = process.execPath, timeoutMs = 20_000, shutdownTimeoutMs = 5_000, requireMobile = false,
} = {}) {
  const root = await mkdtemp(path.join(tmpdir(), 'cats-packaged-startup-'));
  const runtime = createServer((_request, response) => {
    response.writeHead(503, { 'content-type': 'application/json' });
    response.end('{"error":"isolated startup fixture: Runtime unavailable"}');
  });
  let child;
  let closed;
  let timer;
  let output = '';
  try {
    const mobileRoot = path.resolve(resourcesRoot, 'mobile');
    if (requireMobile) await verifyMobileBuild(mobileRoot);
    // TEMP/TMPDIR may itself point into a checkout or through a junction.
    // Refuse any physical ancestor that could satisfy an omitted dependency.
    for (let ancestor = await realpath(root); ; ancestor = path.dirname(ancestor)) {
      let canBorrow = false;
      try { await access(path.join(ancestor, 'node_modules')); canBorrow = true; }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
      assert.equal(canBorrow, false, 'Startup isolation requires a TEMP/TMPDIR with no ancestor node_modules');
      if (path.dirname(ancestor) === ancestor) break;
    }
    const appRoot = path.join(root, 'app-sidecar');
    // Running directly under release/ can silently resolve a missing package
    // from the development checkout's ancestor node_modules and falsely pass.
    await cp(path.join(resourcesRoot, 'app-sidecar'), appRoot, { recursive: true });
    const version = JSON.parse(await readFile(path.join(appRoot, 'package.json'), 'utf8')).version;
    const cwd = path.join(root, 'cwd');
    await mkdir(cwd);
    const runtimePort = await listen(runtime);
    const reservation = createServer();
    const appPort = await listen(reservation);
    await new Promise((resolve) => reservation.close(resolve));
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
      /^(PATH|PATHEXT|SYSTEMROOT|WINDIR|COMSPEC|SYSTEMDRIVE|TEMP|TMP|TMPDIR|LANG|LC_.*)$/i.test(key)));
    Object.assign(env, {
      HOME: root, USERPROFILE: root, APPDATA: root, LOCALAPPDATA: root,
      XDG_CONFIG_HOME: root, XDG_DATA_HOME: root, XDG_CACHE_HOME: root,
      ELECTRON_RUN_AS_NODE: '1', CATS_HOST: '127.0.0.1', CATS_PORT: String(appPort),
      CATS_PLATFORM_DIR: path.join(root, 'state/platform'),
      CATS_DESKTOP_DIR: path.join(root, 'state/desktop'),
      CATS_RUNTIME_DIR: path.join(root, 'state/runtime'),
      CATS_PLATFORM_PACKAGE_ROOT: appRoot,
      CATS_RUNTIME_PACKAGE_ROOT: path.resolve(resourcesRoot, 'cats-runtime'),
      CATS_RUNTIME_BASE_URL: `http://127.0.0.1:${runtimePort}`,
      CATS_APP_BUNDLE_PATH: path.join(appRoot, 'official-apps/bundle.lock.json'),
      ...(requireMobile ? {
        CATS_DESKTOP_MOBILE_PAIRING_ENABLED: 'true',
        CATS_MOBILE_BUNDLE_ROOT: mobileRoot,
      } : {}),
    });
    const ready = await new Promise((resolve, reject) => {
      child = spawn(command, [path.join(appRoot, 'build/server/index.js'),
        '--startup-mode=app-managed', '--managed-by=cats-packaging-check', '--ready-output=json'],
      { cwd, env, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
      closed = new Promise((done) => child.once('close', done));
      let pending = '';
      const collect = (chunk) => { output = (output + chunk.toString()).slice(-32_768); };
      child.stderr.on('data', collect);
      child.stdout.on('data', (chunk) => {
        collect(chunk);
        pending += chunk.toString();
        const lines = pending.split(/\r?\n/);
        pending = lines.pop().slice(-32_768);
        for (const line of lines) {
          try {
            const event = JSON.parse(line);
            if (event.event === 'app.ready' && event.service === 'cats-platform' && event.ready === true) resolve(event);
          } catch { /* Startup can include ordinary diagnostic lines. */ }
        }
      });
      child.once('error', reject);
      child.once('close', (code) => reject(new Error(`Packaged Platform exited before readiness (${code}):\n${output}`)));
      timer = setTimeout(() => reject(new Error(`Packaged Platform readiness timed out:\n${output}`)), timeoutMs);
    });
    clearTimeout(timer);
    assert.equal(ready.pid, child.pid, 'Readiness must belong to the spawned sidecar');
    assert.equal(ready.version, version);
    const response = await fetch(`http://127.0.0.1:${appPort}/health`, { signal: AbortSignal.timeout(5_000) });
    assert.equal(response.status, 200, `Packaged Platform health failed:\n${output}`);
    const health = await response.json();
    assert.equal(health.service, 'cats-platform');
    assert.equal(health.startup.pid, child.pid);
    assert.equal(health.readiness.ready, true);
    assert.equal(health.version, version);
    if (requireMobile) await verifyExpoGoPairing(`http://127.0.0.1:${appPort}`);
    const runtimeStartup = await verifyPackagedRuntimeStartup(resourcesRoot, root, env, {
      command, timeoutMs, shutdownTimeoutMs,
    });
    return { platformStartup: true, runtimeStartup, version, isolatedState: true, runtime: 'unavailable-fixture',
      ...(requireMobile ? { expoGoPairing: ['ios', 'android'] } : {}),
    };
  } finally {
    clearTimeout(timer);
    if (child && child.exitCode === null && child.signalCode === null) {
      child.stdin.end();
      // stdin end requests the real Platform's graceful shutdown. SIGTERM is
      // also handled by Platform, so use SIGKILL if that shutdown gets stuck.
      const killTimer = setTimeout(() => child.kill('SIGKILL'), shutdownTimeoutMs);
      await closed;
      clearTimeout(killTimer);
    }
    if (closed) await closed;
    runtime.closeAllConnections();
    await new Promise((resolve) => runtime.close(resolve));
    await rm(root, { recursive: true, force: true });
  }
}

if (path.resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--help')) console.log('Usage: verify-packaged-platform-startup.mjs --resources <directory>');
  else if (process.argv.length !== 4 || process.argv[2] !== '--resources') {
    console.error('Expected --resources <directory>. Use --help.'); process.exitCode = 1;
  } else verifyPackagedPlatformStartup(path.resolve(process.argv[3]))
    .then((result) => console.log(JSON.stringify(result)))
    .catch((error) => { console.error(error); process.exitCode = 1; });
}
