import {createHash} from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { access, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { sha256, PLATFORM_VERSION } from '#cats-app-package';
import { encodeAppPackage } from '#cats-app-encode';
import { loadCatlasKnowledge } from '../build/server/platform/catlas/knowledge.js';
import { loadProductKnowledge } from '../build/server/platform/knowledge/productKnowledge.js';
import { seedRuntimeNotices, seedRendererNotices } from './fixtures/desktopLicenseFixture.js';
import { AppInfo } from 'app-builder-lib/out/appInfo.js';
import { readPackageJson } from 'app-builder-lib/out/util/packageMetadata.js';

import { resolveDesktopHostConfig } from '../build/desktop/config.js';
import { resolveDesktopWindowIconPath } from '../build/desktop/windowIcon.js';
import {
  buildWindowsExecutableEditOptions,
  resolveWindowsExecutableEditPlan,
} from '../scripts/shared/edit-windows-exe-icon.mjs';
import {
  buildInstallerEnvironment,
  parseArgs as parseBuildDesktopInstallerArgs,
} from '../scripts/build-desktop-installer.mjs';
import {
  assertDesktopIconAssetsPresent,
  parseArgs as parsePackageDesktopArgs,
  resolveRequiredDesktopIconPaths,
} from '../scripts/package-desktop.mjs';
import {
  createDesktopPackagingPlan,
  stageDesktopPackagingOutputs,
  appIngressNativePackages,
  imageNativePackages,
} from '../build/desktop/packaging.js';

async function seedFile(path, contents = '') {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, contents);
}

function createPinnedApp(compatibility = PLATFORM_VERSION) {
  const manifest = { id: 'cats.usage', version: '0.1.0', compatibility: { catsPlatform: compatibility, appSdk: '1.x' }, entrypoints: { renderer: 'renderer/index.html' } };
  const bytes = encodeAppPackage({ manifest, files: [{ path: 'renderer/index.html', data: Buffer.from('<head></head><body>Usage</body>') }] });
  return { id: manifest.id, version: manifest.version, sha256: sha256(bytes), artifact: 'usage-0.1.0.catsapp', bytes, manifest };
}

test('both Desktop entrypoints accept explicit lock paths and fail on a missing value', () => {
  const lock = '../cats-apps/dist/usage-0.1.0.lock.json';
  assert.equal(parseBuildDesktopInstallerArgs(['--apps-lock', lock], {}).appsLock, lock);
  assert.equal(parsePackageDesktopArgs(['--apps-lock', lock], {}).appsLock, lock);
  assert.equal(parsePackageDesktopArgs([], { CATS_DESKTOP_APPS_LOCK: lock }).appsLock, lock);
  assert.throws(() => parseBuildDesktopInstallerArgs(['--apps-lock'], {}), /requires a path/);
  assert.throws(() => parsePackageDesktopArgs(['--apps-lock', '--platform'], {}), /requires a path/);
});

test('invalid app pins fail before any existing Desktop stage is removed', async () => {
  const workingDir = await mkdtemp(join(tmpdir(), 'cats-desktop-pin-rejection-'));
  const outputRoot = join(workingDir, 'desktop-packaging');
  const marker = join(outputRoot, 'keep.txt'); await seedFile(marker, 'previous stage');
  const config = resolveDesktopHostConfig({ env: {}, userDataDir: join(workingDir, 'profile'), catsHomeDir: join(workingDir, '.cats') });
  for (const apps of [
    [{ ...createPinnedApp(), sha256: '0'.repeat(64) }],
    [{ ...createPinnedApp(), version: '0.2.0' }],
    [createPinnedApp('9.x')],
    [createPinnedApp(), createPinnedApp()],
  ]) {
    await assert.rejects(stageDesktopPackagingOutputs(config, { outputRoot, apps }), /SHA-256|identity\/version|Incompatible|Duplicate/);
    assert.equal(await readFile(marker, 'utf8'), 'previous stage');
  }
});

function createDesktopIconManifest(overrides = {}) {
  return {
    sourceSvg: 'assets/app-icon-silhouette.svg',
    shape: 'circle',
    app: {
      png: 'assets/build/icon.png',
      ico: 'assets/build/icon.ico',
      icns: 'assets/build/icon.icns',
      installerIcon: 'assets/build/installerIcon.ico',
      uninstallerIcon: 'assets/build/uninstallerIcon.ico',
      installerHeaderIcon: 'assets/build/installerHeaderIcon.ico',
      linuxIcons: {
        16: 'assets/build/icons/linux/16x16.png',
        24: 'assets/build/icons/linux/24x24.png',
        32: 'assets/build/icons/linux/32x32.png',
        48: 'assets/build/icons/linux/48x48.png',
        64: 'assets/build/icons/linux/64x64.png',
        128: 'assets/build/icons/linux/128x128.png',
        256: 'assets/build/icons/linux/256x256.png',
        512: 'assets/build/icons/linux/512x512.png',
      },
    },
    tray: {
      default: 'assets/tray-icon.png',
      retina: 'assets/tray-icon@2x.png',
      template: 'assets/tray-iconTemplate.png',
      templateRetina: 'assets/tray-iconTemplate@2x.png',
    },
    ...overrides,
  };
}

async function seedRuntimeSidecar(runtimeRoot) {
  await seedFile(join(runtimeRoot, 'LICENSE'), await readFile(new URL('../LICENSE', import.meta.url)));
  await seedFile(join(runtimeRoot, 'build', 'runtime', 'index.js'), 'export {};');
  await seedFile(join(runtimeRoot, 'package.json'), JSON.stringify({
    name: 'cats-runtime',
    version: '0.1.0',
    type: 'module',
    exports: { './catalogs': './build/runtime/catalogs/index.js' },
    dependencies: {
      '@hono/node-server': '^1.14.0',
      hono: '^4.7.0',
      'playwright-core': '^1.58.2',
      yaml: '^2.8.2',
    },
  }, null, 2));
  await seedFile(join(runtimeRoot, 'public', 'index.html'), '<!doctype html>');
  await seedFile(join(runtimeRoot, 'public', 'playground.html'), '<!doctype html>');
  await seedFile(join(runtimeRoot, 'public', 'provider-setup.html'), '<!doctype html>');
  await seedFile(join(runtimeRoot, 'runtime-skills', 'README.md'), '# skills');
  await seedFile(join(runtimeRoot, 'runtime-skills', 'chat', 'fixture-product', 'SKILL.md'), 'Product fixture');
  await seedFile(join(runtimeRoot, 'runtime-skills', 'content-profile.json'), JSON.stringify({ schemaVersion: 1, profile: 'preview' }));
  await seedFile(join(runtimeRoot, 'runtime-skills', 'preview', 'fixture-preview', 'SKILL.md'), 'Preview fixture');
  await seedFile(join(runtimeRoot, 'runtime-skills', 'preview', 'fixture-preview', 'references', 'workflow.md'), 'Preview resource');
  await seedFile(join(runtimeRoot, 'skills', 'developer-only', 'SKILL.md'), 'Developer fixture');
  await seedFile(join(runtimeRoot, 'config', 'management.yaml.example'), 'version: 1\n');
  await seedFile(join(runtimeRoot, 'config', 'providers.yaml.example'), 'version: 1\n');
  const factory = 'schema_version: 2\ncatalogs: []\n';
  await seedFile(join(runtimeRoot, 'config', 'curated-model-catalogs.yaml.example'), factory);
  await seedFile(join(runtimeRoot, 'config', 'curated-model-catalogs.generated.json'), JSON.stringify({sourceDigest:createHash('sha256').update(factory).digest('hex')}));
  await seedFile(join(runtimeRoot, 'config', 'catalog-schema1-migration.json'), '[]');
  await seedFile(join(runtimeRoot, 'build', 'runtime', 'catalogs', 'index.js'), 'export {catalogCapabilities} from "./bindings.js";');
  await seedFile(join(runtimeRoot, 'build', 'runtime', 'catalogs', 'bindings.js'), 'export const catalogCapabilities = {schemaVersion:2,bindingVersion:1,localOverrides:true};');
  await seedFile(join(runtimeRoot, 'build', 'runtime', 'bin', 'catalogs.js'), 'import {catalogCapabilities} from "../catalogs/index.js"; console.log(JSON.stringify(catalogCapabilities));');
  await seedFile(join(runtimeRoot, 'node_modules', '@hono', 'node-server', 'package.json'), '{"name":"@hono/node-server"}');
  await seedFile(join(runtimeRoot, 'node_modules', 'hono', 'package.json'), '{"name":"hono"}');
  await seedFile(join(runtimeRoot, 'node_modules', 'playwright-core', 'package.json'), '{"name":"playwright-core"}');
  await seedFile(join(runtimeRoot, 'node_modules', 'yaml', 'package.json'), '{"name":"yaml"}');
  await seedFile(join(runtimeRoot, 'node_modules', 'vitest', 'package.json'), '{"name":"vitest"}');
}

async function smokeStagedCatalog(root) {
  const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const modulePath = manifest.exports['./catalogs'];
  const module = await import(pathToFileURL(join(root, modulePath)).href);
  assert.deepEqual(module.catalogCapabilities, { schemaVersion: 2, bindingVersion: 1, localOverrides: true });
  const cli = spawnSync(process.execPath, [join(root, 'build/runtime/bin/catalogs.js')], { encoding: 'utf8', windowsHide: true });
  assert.equal(cli.status, 0, cli.stderr);
  assert.deepEqual(JSON.parse(cli.stdout), module.catalogCapabilities);
  const generated = JSON.parse(await readFile(join(root, 'config/curated-model-catalogs.generated.json'), 'utf8'));
  assert.equal(generated.sourceDigest, createHash('sha256').update(await readFile(join(root, 'config/curated-model-catalogs.yaml.example'))).digest('hex'));
}

async function seedPlatformServerBundle(packageRoot, contents = 'export const layout = "bundle";') {
  await seedFile(join(packageRoot, 'build', 'server-bundle', 'index.js'), contents);
  await seedFile(join(packageRoot, 'build', 'server-bundle', 'index.js.map'), '{"version":3}');
  await seedFile(join(packageRoot, 'build', 'server-bundle', 'stateMaintenanceWorker.js'), 'process.exit(0);');
  await seedFile(join(packageRoot, 'build', 'server-bundle', 'stateMaintenanceWorker.js.map'), '{"version":3}');
  await seedFile(join(packageRoot, 'build', 'server-bundle', 'stateMaintenanceNativeWorker.js'), 'process.exit(0);');
  await seedFile(join(packageRoot, 'build', 'server-bundle', 'stateMaintenanceNativeWorker.js.map'), '{"version":3}');
}

async function seedRuntimeBundle(runtimeRoot, contents = 'export const layout = "bundle";') {
  await seedFile(join(runtimeRoot, 'build', 'runtime-bundle', 'index.js'), contents);
  await seedFile(join(runtimeRoot, 'build', 'runtime-bundle', 'index.js.map'), '{"version":3}');
  await seedRuntimeNotices(join(runtimeRoot, 'build/runtime-bundle'), contents);
}

async function seedAppSidecarRuntimeDependencies(packageRoot) {
  await seedFile(join(packageRoot, 'LICENSE'), await readFile(new URL('../LICENSE', import.meta.url)));
  await seedFile(join(packageRoot, 'config', 'orchestrator-knowledge.json'),
    await readFile(new URL('../config/orchestrator-knowledge.json', import.meta.url), 'utf8'));
  await seedFile(join(packageRoot, 'config', 'catlas-knowledge.json'),
    await readFile(new URL('../config/catlas-knowledge.json', import.meta.url), 'utf8'));
  await seedFile(join(packageRoot, 'packages', 'app-sdk', 'package.json'), '{"version":"1.0.0","type":"module"}');
  await seedFile(join(packageRoot, 'packages', 'app-sdk', 'package.js'), 'export {};');
  await seedFile(join(packageRoot, 'packages', 'app-sdk', 'browser.js'), '// SDK fixture');
  const natives = appIngressNativePackages(['windows', 'macos', 'linux']);
  const images = imageNativePackages(['windows', 'macos', 'linux']);
  for (const dependency of ['js-yaml', 'argparse', 'fflate', '@ngrok/ngrok', '@cats-inc/platform-ui-web',
    'sharp', '@img/colour', 'detect-libc', ...natives, ...images]) {
    await seedFile(
      join(packageRoot, 'node_modules', dependency, 'package.json'),
      JSON.stringify({ name: dependency, version: '0.0.0-test', main: 'index.js',
        ...(dependency === '@ngrok/ngrok' ? { optionalDependencies: Object.fromEntries(natives.map(name => [name, '0.0.0-test'])) } : {}),
        ...(dependency === 'sharp' ? { optionalDependencies: Object.fromEntries(images.map(name => [name, '0.0.0-test'])) } : {}) }, null, 2),
    );
    await seedFile(
      join(packageRoot, 'node_modules', dependency, 'index.js'),
      'module.exports = {};\n',
    );
    if (natives.includes(dependency)) await seedFile(join(packageRoot, 'node_modules', dependency, 'fixture.node'));
    if (images.includes(dependency)) {
      await seedFile(join(packageRoot, 'node_modules', dependency, 'lib',
        dependency.includes('libvips') ? 'libvips-fixture.so' : 'fixture.node'));
    }
  }
}

async function seedWindowsSetupAssets(packageRoot) {
  await seedAppSidecarRuntimeDependencies(packageRoot);
  await seedFile(join(packageRoot, 'scripts', 'windows', '_NativeInstallerSupport.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', '_VerifiedNpmUpdate.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', '_HiddenProcess.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', '_PackagedUninstall.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', '_NpmCliInstaller.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Node.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-VcRedist.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-GitHubCli.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Git.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Setup-NodeGlobalPrefix.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Setup-CliReadiness.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-ClaudeCode.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-CursorAgent.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Goose.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Junie.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-KimiCode.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-KiroCli.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Codex.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Antigravity.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Grok.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Copilot.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-OpenCode.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-KiloCli.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Auggie.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Pi.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Cline.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Devin.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-MetaCli.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Install-Ollama.ps1'), '# helper');
  await seedFile(join(packageRoot, 'scripts', 'windows', 'Check-WindowsSetupReadiness.ps1'), '# helper');
  await seedFile(join(packageRoot, 'config', 'provider-capability-bootstrap.yaml.example'), '# example\n');
  await seedFile(join(packageRoot, 'config', 'desktop-feature-packs.lock.json'), '{"schemaVersion":1,"packs":[]}\n');
}

async function seedUnixSetupAssets(packageRoot, platform) {
  await seedFile(join(packageRoot, 'scripts', platform, 'provider-version-common.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'verified-npm-update.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'provider-cli-common.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'node-cli-common.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-node.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-github-cli.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-git.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'setup-node-global-prefix.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-claude-code.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-cursor-agent.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-goose.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-junie.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-kimi-code.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-kiro-cli.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-codex.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-antigravity.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-grok.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-copilot.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-opencode.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-kilo.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-auggie.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-pi.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-cline.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-devin.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'install-meta-cli.sh'), '#!/usr/bin/env bash\n');
  await seedFile(join(packageRoot, 'scripts', platform, 'check-installation.sh'), '#!/usr/bin/env bash\n');
}

test('createDesktopPackagingPlan keeps self-hosted npm compatibility while defining platform outputs', () => {
  const config = resolveDesktopHostConfig({
    env: {
      CATS_DESKTOP_APP_ENTRY: 'C:/repo/cats-platform/build/server/index.js',
      CATS_DESKTOP_RUNTIME_ENTRY: 'C:/repo/cats-runtime/build/runtime/index.js',
      CATS_DESKTOP_RUNTIME_ROOT: 'C:/repo/cats-runtime',
    },
    userDataDir: 'C:/Users/test/AppData/Roaming/Cats',
    catsHomeDir: 'C:/Users/test/.cats',
  });

  const plan = createDesktopPackagingPlan(config, {
    generatedAt: new Date('2026-03-24T12:00:00.000Z'),
  });

  assert.equal(plan.strategy, 'electron-sidecar-bundle');
  assert.deepEqual(plan.sidecarLayout, {
    app: 'split',
    runtime: 'split',
  });
  assert.equal(plan.selfHostedNpmCompatible, true);
  assert.equal(plan.targets.some((target) => target.platform === 'windows'), true);
  assert.equal(plan.targets.some((target) => target.platform === 'macos'), true);
  assert.equal(plan.targets.some((target) => target.platform === 'linux'), true);
  assert.equal(plan.installer.requiresBundledRuntimeSidecar, true);
  assert.equal(plan.installer.providerSetup.baselineMode, 'api_baseline');
  assert.equal(plan.installer.providerSetup.executionDefaults.hostOwned, true);
  assert.equal(plan.installer.providerSetup.executionDefaults.rendererShellAccess, false);
  assert.equal(
    plan.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'claude_code'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-claude-native-installer'),
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'opencode'
        && provider.pack === 'native_cli_pack'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-opencode-native-installer'),
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'kilo'
        && provider.pack === 'native_cli_pack'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-kilo-native-installer'),
    ),
    true,
  );
  const bundledNativeProviders = plan.installer.providerSetup.localProviders.map((provider) => provider.id);
  assert.equal(
    bundledNativeProviders.indexOf('kilo'),
    bundledNativeProviders.indexOf('opencode') + 1,
  );
  assert.equal(
    plan.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'kiro'
        && provider.pack === 'native_cli_pack'
        && provider.platform === 'cross_platform'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-kiro-native-installer')
        && provider.helperIds.includes('linux-kiro-native-installer')
        && provider.helperIds.includes('macos-kiro-native-installer'),
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'goose'
        && provider.pack === 'native_cli_pack'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-goose-native-installer'),
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'junie'
        && provider.pack === 'native_cli_pack'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-junie-native-installer'),
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'ollama'
        && provider.pack === 'local_model_pack'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-ollama-local-model-installer'),
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-claude-native-installer'
        && helper.assetId === 'windows-claude-native-installer-script'
        && helper.supportsCheckOnly === true
        && helper.supportsUpgrade === true,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-cursor-native-installer'
        && helper.assetId === 'windows-cursor-native-installer-script'
        && helper.supportsCheckOnly === true
        && helper.supportsApply === true,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-goose-native-installer'
        && helper.assetId === 'windows-goose-native-installer-script'
        && helper.supportsCheckOnly === true
        && helper.supportsUpgrade === true,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-junie-native-installer'
        && helper.assetId === 'windows-junie-native-installer-script'
        && helper.supportsCheckOnly === true
        && helper.supportsForce === true,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-install-readiness-audit'
        && helper.assetId === 'windows-setup-readiness-audit-script'
        && helper.supportsCheckOnly === true
        && helper.supportsApply === false,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'linux-install-readiness-audit'
        && helper.assetId === 'linux-setup-readiness-audit-script'
        && helper.platform === 'linux'
        && helper.supportsCheckOnly === true,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'macos-install-readiness-audit'
        && helper.assetId === 'macos-setup-readiness-audit-script'
        && helper.platform === 'macos'
        && helper.supportsCheckOnly === true,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-kiro-native-installer'
        && helper.assetId === 'windows-kiro-native-installer-script'
        && helper.platform === 'windows'
        && helper.supportsForce === true
        // install.ps1 installs per user under %LOCALAPPDATA%; no UAC prompt.
        && helper.requiresElevation === false,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-ollama-local-model-installer'
        && helper.assetId === 'windows-ollama-local-model-installer-script'
        && helper.pack === 'local_model_pack'
        && helper.supportsUpgrade === true
        && helper.requiresElevation === false,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.knowledgeSources.some(
      (source) => source.id === 'environment-bootstrap' && source.productDependency === false,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-npm-prefix-helper' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-node-host-installer'
        && helper.assetId === 'windows-node-host-installer-script'
        && helper.kind === 'prerequisite_helper'
        && helper.requiresElevation === true
        && helper.supportsUninstall === false
        && helper.supportsUpgrade === true,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-github-cli-installer'
        && helper.assetId === 'windows-github-cli-installer-script'
        && helper.kind === 'prerequisite_helper'
        && helper.requiresElevation === true
        && helper.supportsUninstall === false
        && helper.supportsUpgrade === true,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'linux-node-host-installer'
        && helper.kind === 'prerequisite_helper'
        && helper.requiresElevation === false
        && helper.supportsUninstall === false,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'macos-github-cli-installer'
        && helper.kind === 'prerequisite_helper'
        && helper.requiresElevation === false
        && helper.supportsUninstall === false,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-git-installer'
        && helper.assetId === 'windows-git-installer-script'
        && helper.kind === 'prerequisite_helper'
        && helper.requiresElevation === true
        && helper.supportsApply === true
        && helper.supportsUninstall === false,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'macos-git-installer'
        && helper.kind === 'prerequisite_helper'
        && helper.requiresElevation === false
        && helper.supportsApply === true
        && helper.supportsUninstall === false,
    ),
    true,
  );
  // Linux names the package-manager command instead of running sudo.
  assert.equal(
    plan.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'linux-git-installer'
        && helper.kind === 'prerequisite_helper'
        && helper.supportsCheckOnly === true
        && helper.supportsApply === false
        && helper.supportsUpgrade === false
        && helper.supportsForce === false
        && helper.supportsUninstall === false,
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-opencode-native-installer' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-claude-native-installer' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-cursor-native-installer' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-goose-native-installer' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-junie-native-installer' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-kiro-native-installer' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-install-readiness-audit' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-ollama-local-model-installer' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'linux-opencode-native-installer' && asset.status === 'ported',
    ),
    true,
  );
  assert.equal(
    plan.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'macos-opencode-native-installer' && asset.status === 'ported',
    ),
    true,
  );
  const windowsTarget = plan.targets.find((target) => target.id === 'windows-x64');
  const linuxTarget = plan.targets.find((target) => target.id === 'linux-x64');
  const macosTarget = plan.targets.find((target) => target.id === 'macos-universal');
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-node-host-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-github-cli-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-git-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-npm-prefix-helper-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-opencode-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-claude-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-cursor-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-goose-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-junie-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-kiro-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-ollama-local-model-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-setup-readiness-audit-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    windowsTarget?.artifacts.some(
      (artifact) => artifact.id === 'windows-hidden-process-support-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTarget?.artifacts.some(
      (artifact) => artifact.id === 'linux-setup-assets-manifest' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTarget?.artifacts.some(
      (artifact) => artifact.id === 'linux-opencode-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTarget?.artifacts.some(
      (artifact) => artifact.id === 'linux-setup-readiness-audit-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTarget?.artifacts.some(
      (artifact) => artifact.id === 'linux-provider-cli-common-support-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTarget?.artifacts.some(
      (artifact) => artifact.id === 'linux-node-cli-common-support-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    macosTarget?.artifacts.some(
      (artifact) => artifact.id === 'macos-setup-assets-manifest' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    macosTarget?.artifacts.some(
      (artifact) => artifact.id === 'macos-opencode-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    macosTarget?.artifacts.some(
      (artifact) => artifact.id === 'macos-setup-readiness-audit-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    macosTarget?.artifacts.some(
      (artifact) => artifact.id === 'macos-provider-cli-common-support-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    macosTarget?.artifacts.some(
      (artifact) => artifact.id === 'macos-node-cli-common-support-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
});

test('package.json wires Windows, macOS, and Linux installer targets through electron-builder', async () => {
  const packageJson = JSON.parse(await readFile(join(process.cwd(), 'package.json'), 'utf8'));

  assert.equal(packageJson.main, 'build/desktop/main.js');
  assert.equal(Object.hasOwn(packageJson, 'types'), false);
  assert.equal(packageJson.scripts.build, 'npm run catalog:check && npm run clean:build && node scripts/build-server-artifacts.mjs && npm run build:web && npm run build:mobile && npm run build:host');
  assert.equal(packageJson.scripts['build:server-bundle'], 'node scripts/bundle-server.mjs');
  assert.equal(packageJson.scripts['build:mobile'], 'npm run mobile:install && npm run mobile:export && node scripts/check-mobile-build.mjs');
  assert.equal(packageJson.scripts['build:mobile:check'], 'npm run mobile:install && npm run mobile:typecheck && npm run mobile:export && node scripts/check-mobile-build.mjs');
  assert.equal(
    packageJson.scripts['mobile:install'],
    'npm ci --prefix mobile && node scripts/patch-mobile-hermesc.mjs',
  );
  assert.equal(packageJson.scripts['mobile:export'], 'cd mobile && npx expo export --platform all --output-dir ../build/mobile --source-maps && node ../scripts/stage-mobile-notices.mjs');
  assert.equal(packageJson.scripts['desktop:package:linux'], 'node scripts/build-desktop-installer.mjs --target linux');
  assert.equal(packageJson.scripts['desktop:package:macos'], 'node scripts/build-desktop-installer.mjs --target macos');
  assert.equal(packageJson.scripts['desktop:package:windows'], 'node scripts/build-desktop-installer.mjs --target windows');
  assert.equal(packageJson.scripts['desktop:smoke:linux'], 'bash ./scripts/linux/test-linux-package-smoke.sh');
  assert.equal(packageJson.scripts['desktop:smoke:macos'], 'bash ./scripts/macos/test-macos-package-smoke.sh');
  assert.equal(packageJson.scripts['start:server'], 'node build/server/index.js');
  assert.equal(packageJson.build.extraMetadata?.name, 'Cats');
  assert.equal(packageJson.build.afterPack, './scripts/shared/edit-windows-exe-icon.mjs');
  assert.equal(packageJson.build.win.target[0].target, 'nsis');
  // The build targets are exactly the declared release set: anything extra ends
  // up rejected by validate-release-assets, so producing it only wastes a build.
  assert.deepEqual(
    packageJson.build.win.target,
    [{ target: 'nsis', arch: ['x64', 'arm64'] }],
  );
  // One installer per architecture rather than electron-builder's default
  // combined installer, which would rename the x64 asset and double every
  // download. Both installers still share the single latest.yml feed.
  assert.equal(packageJson.build.nsis.buildUniversalInstaller, false);
  assert.equal(packageJson.build.win.artifactName, 'Cats-${version}-setup-${arch}.${ext}');
  // Each Windows architecture carries only its own self-contained voice helper.
  assert.deepEqual(packageJson.build.win.extraResources, [
    { from: 'build/native-windows/${arch}', to: 'native', filter: ['**/*'] },
  ]);
  assert.deepEqual(
    packageJson.build.mac.target,
    [{ target: 'dmg', arch: ['universal'] }, { target: 'zip', arch: ['universal'] }],
  );
  // The universal merge refuses a single-arch Mach-O that is identical in the
  // x64 and arm64 bundles. npm installs ngrok's host-arch addon next to the
  // universal one, which ngrok loads first, so only the universal one ships.
  assert.deepEqual(packageJson.build.mac.files, [
    '!node_modules/@ngrok/ngrok-darwin-x64/**',
    '!node_modules/@ngrok/ngrok-darwin-arm64/**',
  ]);
  // sharp ships only in the sidecar, with one single-arch native package per macOS architecture
  // that is identical in both bundles, so the merge must keep those files as they are. Check the
  // rule with the minimatch @electron/universal itself uses.
  const universalRequire = createRequire(join(process.cwd(), 'node_modules/@electron/universal/dist/cjs/index.js'));
  const { minimatch } = universalRequire('minimatch');
  const coveredByX64ArchFiles = (file) => minimatch(file, packageJson.build.mac.x64ArchFiles, { matchBase: true });
  for (const name of imageNativePackages(['macos'])) {
    const binary = name.includes('libvips') ? 'libvips-cpp.8.17.3.dylib' : `${name.slice('@img/'.length)}.node`;
    const file = `Contents/Resources/app-sidecar/node_modules/${name}/lib/${binary}`;
    assert.equal(coveredByX64ArchFiles(file), true, file);
  }
  assert.equal(coveredByX64ArchFiles('Contents/Frameworks/Electron Framework.framework/Versions/A/Electron Framework'), false);
  assert.equal(coveredByX64ArchFiles('Contents/Resources/native/cats-voice-helper'), false);
  // The Electron main process never loads sharp, so its packages stay out of app.asar on every OS;
  // otherwise the host-arch natives npm installed would also break the macOS merge.
  for (const pattern of ['!node_modules/sharp/**', '!node_modules/@img/**', '!node_modules/detect-libc/**']) {
    assert.equal(packageJson.build.files.includes(pattern), true, pattern);
  }
  assert.deepEqual(
    packageJson.build.linux.target,
    [{ target: 'deb', arch: ['x64', 'arm64'] }],
  );
  assert.equal(packageJson.build.nsis.oneClick, false);
  assert.equal(packageJson.build.win.icon, 'icon.ico');
  assert.equal(packageJson.build.win.signAndEditExecutable, false);
  assert.equal(packageJson.build.mac.icon, 'icon.icns');
  assert.equal(packageJson.build.linux.icon, 'icons/linux');
  assert.equal(packageJson.build.nsis.installerIcon, 'installerIcon.ico');
  assert.equal(packageJson.build.nsis.uninstallerIcon, 'uninstallerIcon.ico');
  assert.equal(packageJson.build.nsis.installerHeaderIcon, 'installerHeaderIcon.ico');
  assert.equal(packageJson.build.files.includes('assets/build/icon.ico'), true);
  assert.equal(packageJson.build.files.includes('assets/build/icon.png'), true);
  assert.equal(packageJson.build.extraResources.some(
    (entry) => entry.to === 'desktop/setup-assets',
  ), true);
  assert.equal(packageJson.build.extraResources.some(
    (entry) => entry.from === 'build/desktop-packaging/shared/app-sidecar/package.json'
      && entry.to === 'app-sidecar/package.json',
  ), true);
  assert.equal(packageJson.build.extraResources.some(
    (entry) => entry.from === 'build/desktop-packaging/shared/app-sidecar/node_modules'
      && entry.to === 'app-sidecar/node_modules'
      && Array.isArray(entry.filter)
      && entry.filter.includes('!**/.bin{,/**/*}'),
  ), true);
  // npm's .bin links are not needed at run time. Staging copies relative links as absolute
  // ones, and a nested one (sharp/node_modules/.bin/semver) broke the macOS universal merge,
  // so electron-builder's own filter must drop .bin at every depth, not only the top level.
  const { FileMatcher } = createRequire(import.meta.url)('app-builder-lib/out/fileMatcher.js');
  const tree = await mkdtemp(join(tmpdir(), 'cats-bin-filter-'));
  try {
    for (const file of ['.bin/semver', 'sharp/node_modules/.bin/semver', 'sharp/node_modules/semver/bin/semver.js',
      'sharp/lib/index.js', '@img/sharp-darwin-arm64/lib/sharp-darwin-arm64.node']) {
      await seedFile(join(tree, file));
    }
    for (const to of ['app-sidecar/node_modules', 'cats-runtime/node_modules']) {
      const entry = packageJson.build.extraResources.find((resource) => resource.to === to);
      const filter = new FileMatcher(tree, to, (value) => value, entry.filter).createFilter();
      const kept = (file) => filter(join(tree, file), { isDirectory: () => false });
      assert.equal(kept('.bin/semver'), false, `${to}: .bin/semver`);
      assert.equal(kept('sharp/node_modules/.bin/semver'), false, `${to}: nested .bin`);
      assert.equal(kept('sharp/node_modules/semver/bin/semver.js'), true, `${to}: nested package`);
      assert.equal(kept('sharp/lib/index.js'), true, `${to}: package file`);
      assert.equal(kept('@img/sharp-darwin-arm64/lib/sharp-darwin-arm64.node'), true, `${to}: native`);
    }
  } finally {
    await rm(tree, { recursive: true, force: true });
  }
  assert.equal(packageJson.build.extraResources.some(
    (entry) => entry.from === 'build/desktop-packaging/shared/cats-runtime'
      && entry.to === 'cats-runtime'
      && Array.isArray(entry.filter)
      && entry.filter.includes('!node_modules{,/**/*}'),
  ), true);
  assert.equal(packageJson.build.extraResources.some(
    (entry) => entry.from === 'build/desktop-packaging/shared/cats-runtime/node_modules'
      && entry.to === 'cats-runtime/node_modules',
  ), true);
  assert.equal(packageJson.build.extraResources.some(
    (entry) => entry.from === 'build/native'
      && entry.to === 'native',
  ), true);
  // build/native ships as resources/native, so the native dependency install prefix must stay
  // outside it; a copy there would put single-arch sharp natives where the macOS merge refuses them.
  const prepareNatives = await readFile(join(process.cwd(), 'scripts/prepare-app-ingress.mjs'), 'utf8');
  assert.match(prepareNatives, /const prefix = path\.join\(root, 'build', 'native-deps'\);/);
  assert.doesNotMatch(prepareNatives, /'build', 'native',/);
  assert.equal(packageJson.build.extraResources.some(
    (entry) => entry.from === 'build/mobile'
      && entry.to === 'mobile'
      && Array.isArray(entry.filter)
      && entry.filter.includes('**/*'),
  ), true);
  assert.equal(
    packageJson.build.mac.extendInfo.NSSpeechRecognitionUsageDescription,
    'Cats uses speech recognition for voice input in the chat composer.',
  );
  assert.equal(
    packageJson.build.mac.extendInfo.NSMicrophoneUsageDescription,
    'Cats uses the microphone for voice input in the chat composer.',
  );
});

test('macOS packaging hardens the runtime and ships the entitlements it then needs', async () => {
  const packageJson = JSON.parse(await readFile(join(process.cwd(), 'package.json'), 'utf8'));

  // electron-builder 26 hardens non-MAS builds unless this is explicitly
  // false, and notarization rejects an unhardened bundle outright. Pinned
  // rather than left to the default so a version bump cannot flip it back.
  assert.equal(packageJson.build.mac.hardenedRuntime, true);
  // Notarization is opted back in per build by build-desktop-installer.mjs, so
  // a local package or an unsigned preview never waits on Apple, and a
  // half-configured release cannot quietly skip it.
  assert.equal(packageJson.build.mac.notarize, false);
  // electron-builder would otherwise run spctl mid-packaging, which cannot
  // pass before the ticket is stapled. The release workflow asserts Gatekeeper
  // on the finished bundle instead.
  assert.equal(packageJson.build.mac.gatekeeperAssess, false);
  // electron-builder resolves both plists out of buildResources by filename.
  // An explicit override would just be a second source of truth for the path.
  assert.equal(Object.hasOwn(packageJson.build.mac, 'entitlements'), false);
  assert.equal(Object.hasOwn(packageJson.build.mac, 'entitlementsInherit'), false);
  assert.equal(packageJson.build.directories.buildResources, 'assets/build');

  const requiredEntitlements = [
    // Electron's V8 JIT: the renderer aborts on launch without these.
    'com.apple.security.cs.allow-jit',
    'com.apple.security.cs.allow-unsigned-executable-memory',
    // Native addons loaded from Resources/app-sidecar and Resources/cats-runtime.
    'com.apple.security.cs.disable-library-validation',
    // Voice input. NSMicrophoneUsageDescription alone stops working once the
    // hardened runtime is on.
    'com.apple.security.device.audio-input',
  ];

  for (const plist of ['entitlements.mac.plist', 'entitlements.mac.inherit.plist']) {
    const contents = await readFile(join(process.cwd(), 'assets', 'build', plist), 'utf8');
    for (const entitlement of requiredEntitlements) {
      assert.equal(
        contents.includes(`<key>${entitlement}</key>`),
        true,
        `${plist} is missing ${entitlement}`,
      );
    }
  }
});

test('resolveDesktopWindowIconPath finds packaged window icons for supported desktop platforms', async () => {
  const workingDir = await mkdtemp(join(tmpdir(), 'cats-window-icon-'));
  const iconIcoPath = join(workingDir, 'assets', 'build', 'icon.ico');
  const iconPngPath = join(workingDir, 'assets', 'build', 'icon.png');

  await seedFile(iconIcoPath, 'ico');
  await seedFile(iconPngPath, 'png');

  assert.equal(resolveDesktopWindowIconPath(workingDir, 'win32'), iconIcoPath);
  assert.equal(resolveDesktopWindowIconPath(workingDir, 'linux'), iconPngPath);
  assert.equal(resolveDesktopWindowIconPath(workingDir, 'darwin'), null);

  await rm(iconIcoPath);
  await rm(iconPngPath);

  assert.equal(resolveDesktopWindowIconPath(workingDir, 'win32'), null);
  assert.equal(resolveDesktopWindowIconPath(workingDir, 'linux'), null);
});

test('Windows afterPack hook preserves the real individual publisher without re-enabling signing', async () => {
  const manifest = await readPackageJson(join(process.cwd(), 'package.json'));
  const plan = resolveWindowsExecutableEditPlan({
    electronPlatformName: 'win32',
    appOutDir: 'C:/release/win-unpacked',
    packager: {
      buildResourcesDir: 'C:/repo/assets/build',
      appInfo: new AppInfo({ metadata: manifest, config: manifest.build }),
      platformSpecificBuildOptions: {
        requestedExecutionLevel: 'asInvoker',
      },
    },
  });

  assert.equal(plan?.executablePath, join('C:/release/win-unpacked', 'Cats.exe'));
  assert.equal(plan?.options.icon, join('C:/repo/assets/build', 'icon.ico'));
  assert.equal(plan?.options['version-string'].ProductName, 'Cats');
  assert.equal(plan?.options['version-string'].CompanyName, 'sammykenny2');
  assert.equal(plan?.options['version-string'].LegalCopyright, 'Copyright (c) 2025 sammykenny2 and contributors');
  assert.equal(Object.hasOwn(plan?.options ?? {}, 'requested-execution-level'), false);

  assert.equal(
    resolveWindowsExecutableEditPlan({
      electronPlatformName: 'darwin',
      appOutDir: 'C:/release/darwin-unpacked',
      packager: {
        buildResourcesDir: 'C:/repo/assets/build',
        appInfo: {
          productFilename: 'Cats',
          productName: 'Cats',
          copyright: '',
          shortVersion: '0.1.0',
          buildVersion: '0.1.0',
          shortVersionWindows: '0.1.0.0',
          companyName: manifest.author.name,
          getVersionInWeirdWindowsForm() {
            return '0.1.0.0';
          },
        },
        platformSpecificBuildOptions: {
          requestedExecutionLevel: 'asInvoker',
        },
      },
    }),
    null,
  );
});

test('Windows executable edit options preserve metadata while setting the packaged icon', () => {
  const plan = buildWindowsExecutableEditOptions({
    executablePath: 'C:/release/win-unpacked/Cats.exe',
    iconPath: 'C:/repo/assets/build/icon.ico',
    productName: 'Cats',
    copyright: 'Copyright (c) 2025 sammykenny2 and contributors',
    shortVersion: '0.1.0',
    buildVersion: '0.1.0',
    shortVersionWindows: '0.1.0.0',
    weirdWindowsVersion: '0.1.0.0',
    companyName: 'sammykenny2',
    internalName: 'Cats',
    requestedExecutionLevel: 'highestAvailable',
  });

  assert.equal(plan.executablePath, 'C:/release/win-unpacked/Cats.exe');
  assert.equal(plan.options['version-string'].FileDescription, 'Cats');
  assert.equal(plan.options['version-string'].InternalName, 'Cats');
  assert.equal(plan.options['requested-execution-level'], 'highestAvailable');
  assert.equal(plan.options.icon, 'C:/repo/assets/build/icon.ico');
});

test('Windows installer smoke-check script validates bundled sidecars and host state', async () => {
  const script = await readFile(
    join(process.cwd(), 'scripts', 'windows', 'Test-WindowsInstallerSmoke.ps1'),
    'utf8',
  );

  assert.match(script, /app-sidecar\\build\\server\\index\.js/);
  assert.match(script, /app-sidecar\\build\\renderer\\index\.html/);
  assert.match(script, /app-sidecar\\package\.json/);
  assert.match(script, /cats-runtime\\build\\runtime\\index\.js/);
  assert.match(script, /cats-runtime\\package\.json/);
  assert.match(script, /cats-runtime\\public\\provider-setup\.html/);
  assert.match(script, /cats-runtime\\runtime-skills\\README\.md/);
  assert.match(script, /cats-runtime\\config\\providers\.yaml\.example/);
  assert.match(script, /cats-runtime\\node_modules\\playwright-core\\package\.json/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Node\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-GitHubCli\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Git\.ps1/);
  assert.match(script, /windows-git-installer-script/);
  assert.match(script, /desktop\\setup-assets\\windows\\Setup-NodeGlobalPrefix\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\_NpmCliInstaller\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Codex\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Antigravity\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Grok\.ps1/);
  assert.match(script, /-CheckOnly -Json -AllowAdmin/);
  assert.match(script, /-Force -DryRun -Json -AllowAdmin/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Copilot\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-OpenCode\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-KiloCli\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Auggie\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Pi\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-ClaudeCode\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-CursorAgent\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Goose\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Junie\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-KiroCli\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Install-Ollama\.ps1/);
  assert.match(script, /desktop\\setup-assets\\windows\\Check-WindowsSetupReadiness\.ps1/);
  assert.match(script, /providerSetup\.localProviders/);
  assert.match(script, /id -eq 'opencode'/);
  assert.match(script, /id -eq 'kilo'/);
  assert.match(script, /windows-ollama-local-model-installer/);
  assert.match(script, /desktop\\setup-assets\\manifest\.json/);
  assert.match(script, /\.cats\\desktop\\state\.json/);
  assert.match(script, /electron-sidecar-bundle/);
  assert.match(script, /ready_for_setup/);
  assert.match(script, /ready_for_chat/);
  assert.match(script, /needs_prerequisites/);
  assert.match(script, /persisted\.savedAt/);
  assert.match(script, /persisted\.diagnostics/);
  assert.match(script, /diagnostics\.serviceLogs/);
  assert.match(script, /diagnostics\.aggregation/);
});

test('macOS and Linux unpacked smoke-check scripts validate bundled sidecars and packaged setup assets', async () => {
  const linuxScript = await readFile(
    join(process.cwd(), 'scripts', 'linux', 'test-linux-package-smoke.sh'),
    'utf8',
  );
  const macosScript = await readFile(
    join(process.cwd(), 'scripts', 'macos', 'test-macos-package-smoke.sh'),
    'utf8',
  );

  assert.match(linuxScript, /release\/linux-unpacked/);
  assert.match(linuxScript, /desktop\/setup-assets\/linux\/setup-node-global-prefix\.sh/);
  assert.match(linuxScript, /desktop\/setup-assets\/linux\/provider-cli-common\.sh/);
  assert.match(linuxScript, /desktop\/setup-assets\/linux\/install-grok\.sh/);
  assert.match(linuxScript, /desktop\/setup-assets\/linux\/install-git\.sh/);
  assert.match(linuxScript, /--check --json/);
  assert.match(linuxScript, /--force --dry-run --json/);
  assert.match(linuxScript, /linux-opencode-native-installer-script/);
  assert.match(linuxScript, /linux-install-readiness-audit/);
  assert.match(macosScript, /release\/mac-universal\/Cats\.app/);
  assert.match(macosScript, /desktop\/setup-assets\/macos\/setup-node-global-prefix\.sh/);
  assert.match(macosScript, /desktop\/setup-assets\/macos\/node-cli-common\.sh/);
  assert.match(macosScript, /desktop\/setup-assets\/macos\/install-grok\.sh/);
  assert.match(macosScript, /desktop\/setup-assets\/macos\/install-git\.sh/);
  assert.match(macosScript, /--check --json/);
  assert.match(macosScript, /--force --dry-run --json/);
  assert.match(macosScript, /macos-opencode-native-installer-script/);
  assert.match(macosScript, /macos-install-readiness-audit/);
});

test('setup asset registry keeps Antigravity and Grok on standalone native metadata', async () => {
  const source = await readFile(
    join(process.cwd(), 'desktop', 'host', 'setupAssets.ts'),
    'utf8',
  );
  const unixTupleStart = source.indexOf("['claude', 'claude-code.sh', 'Claude Code']");
  const unixTupleEnd = source.indexOf(
    '] as const).map(([providerId, scriptSuffix, providerLabel])',
    unixTupleStart,
  );
  const windowsTupleStart = source.indexOf("['codex', 'Install-Codex.ps1', 'OpenAI Codex CLI']");
  const windowsTupleEnd = source.indexOf(
    '] as const).map(([providerId, scriptName, providerLabel])',
    windowsTupleStart,
  );
  const unixMarker = 'id: `${platform}-antigravity-native-installer-script`';
  const unixGrokMarker = 'id: `${platform}-grok-native-installer-script`';
  const unixNextMarker = 'id: `${platform}-setup-readiness-audit-script`';
  const windowsMarker = "id: 'windows-antigravity-native-installer-script'";
  const windowsGrokMarker = "id: 'windows-grok-native-installer-script'";
  const windowsNextMarker = "id: 'windows-claude-native-installer-script'";
  const unixStart = source.indexOf(unixMarker);
  const unixGrokStart = source.indexOf(unixGrokMarker);
  const windowsStart = source.indexOf(windowsMarker);
  const windowsGrokStart = source.indexOf(windowsGrokMarker);
  assert.notEqual(unixTupleStart, -1);
  assert.notEqual(unixTupleEnd, -1);
  assert.notEqual(windowsTupleStart, -1);
  assert.notEqual(windowsTupleEnd, -1);
  assert.notEqual(unixStart, -1);
  assert.notEqual(unixGrokStart, -1);
  assert.notEqual(windowsStart, -1);
  assert.notEqual(windowsGrokStart, -1);
  const unixTuple = source.slice(unixTupleStart, unixTupleEnd);
  const windowsTuple = source.slice(windowsTupleStart, windowsTupleEnd);
  const unixAntigravityBlock = source.slice(unixStart, unixGrokStart);
  const unixGrokBlock = source.slice(
    unixGrokStart,
    source.indexOf(unixNextMarker, unixGrokStart),
  );
  const windowsAntigravityBlock = source.slice(
    windowsStart,
    windowsGrokStart,
  );
  const windowsGrokBlock = source.slice(
    windowsGrokStart,
    source.indexOf(windowsNextMarker, windowsGrokStart),
  );

  assert.doesNotMatch(unixTuple, /antigravity|install-antigravity/u);
  assert.doesNotMatch(unixTuple, /grok|install-grok/u);
  assert.doesNotMatch(windowsTuple, /antigravity|Install-Antigravity/u);
  assert.doesNotMatch(windowsTuple, /grok|Install-Grok/u);
  assert.match(unixAntigravityBlock, /user-scoped native binary/u);
  assert.match(unixGrokBlock, /user-scoped native binary under ~\/\.grok\/bin/u);
  assert.match(windowsAntigravityBlock, /user-scoped native binary/u);
  assert.match(windowsGrokBlock, /user-scoped native binary/u);
  assert.doesNotMatch(unixAntigravityBlock, /npm-global|repo-owned Unix helper contract/u);
  assert.doesNotMatch(unixGrokBlock, /npm-global|repo-owned Unix helper contract/u);
  assert.doesNotMatch(windowsAntigravityBlock, /npm-global|repo-owned Unix helper contract/u);
  assert.doesNotMatch(windowsGrokBlock, /npm-global|repo-owned Unix helper contract/u);
});

test('build-desktop-installer script avoids shell execution on Windows', async () => {
  const script = await readFile(
    join(process.cwd(), 'scripts', 'build-desktop-installer.mjs'),
    'utf8',
  );
  const linuxWrapper = await readFile(
    join(process.cwd(), 'scripts', 'linux', 'build-linux-installer.sh'),
    'utf8',
  );
  const macosWrapper = await readFile(
    join(process.cwd(), 'scripts', 'macos', 'build-macos-installer.sh'),
    'utf8',
  );

  assert.match(script, /<current\|windows\|macos\|linux>/);
  assert.match(script, /--arch <x64\|arm64\|universal>/);
  assert.match(script, /--format <nsis\|dmg\|pkg\|zip\|AppImage\|deb\|tar\.gz>/);
  assert.match(script, /--sidecar-layout <split\|bundle>/);
  assert.match(script, /Without --arch\/--format, the electron-builder target matrix from package\.json is preserved\./);
  assert.match(script, /case 'darwin':/);
  assert.match(script, /case 'linux':/);
  assert.match(script, /macos:\s*\['dmg', 'pkg', 'zip'\]/);
  assert.match(script, /linux:\s*\['AppImage', 'deb', 'tar\.gz'\]/);
  assert.match(script, /candidate\.toLowerCase\(\) === value\.toLowerCase\(\)/);
  // Multiple formats per platform: macOS ships the DMG users install plus the
  // ZIP electron-updater reads.
  assert.match(script, /export function normalizeFormats\(target, formatOverride\)/);
  assert.match(script, /--mac/);
  assert.match(script, /--linux/);
  assert.match(script, /npm-cli\.js/);
  assert.match(script, /npx-cli\.js/);
  assert.match(script, /process\.execPath/);
  assert.match(script, /env\.CSC_IDENTITY_AUTO_DISCOVERY = 'false'/);
  assert.match(
    script,
    /const MACOS_NOTARIZATION_CREDENTIAL_KEYS = \[\s*'APPLE_API_KEY',\s*'APPLE_API_KEY_ID',\s*'APPLE_API_ISSUER',\s*\]/,
  );
  // The notarization keys are scrubbed alongside the certificates: an empty
  // APPLE_API_KEY is read as a relative path to a key file that does not exist.
  assert.match(
    script,
    /const SIGNING_CREDENTIAL_KEYS = \[\s*'WIN_CSC_LINK',\s*'CSC_LINK',\s*'WIN_CSC_KEY_PASSWORD',\s*'CSC_KEY_PASSWORD',\s*\.\.\.MACOS_NOTARIZATION_CREDENTIAL_KEYS,\s*\]/,
  );
  assert.match(script, /for \(const key of SIGNING_CREDENTIAL_KEYS\)/);
  assert.match(script, /typeof value !== 'string' \|\| value\.trim\(\) === ''/);
  assert.match(script, /delete env\[key\]/);
  assert.match(script, /shell: false/);
  assert.match(script, /scripts\/package-desktop\.mjs'/);
  assert.match(script, /'--platform'/);
  assert.match(script, /resolvedTarget/);
  assert.match(script, /'--sidecar-layout',\s*parsed\.sidecarLayout/);
  assert.match(script, /buildNativeVoiceHelpers\(resolvedTarget, parsed\.arch\)/);
  assert.match(script, /'build',\s*'-c',\s*'release',/);
  // A universal DMG merges x64 and arm64 bundles, so the Swift helper has to
  // be universal too or electron-builder refuses the identical binary.
  assert.match(script, /'--arch',\s*'x86_64',\s*'--arch',\s*'arm64',/);
  // Without --arch, electron-builder packages the universal mac target matrix
  // from package.json, so the default helper has to be universal as well.
  assert.match(script, /if \(arches === null \|\| arches\.includes\('universal'\) \|\| arches\.length > 1\)/);
  // Windows publishes one self-contained helper per architecture into the
  // directory package.json maps through electron-builder's ${arch} macro.
  assert.match(script, /resolve\(PROJECT_ROOT, 'build', 'native-windows'\)/);
  // Both Windows helpers (voice and SPEC-133 desktop control) publish this way.
  assert.match(script, /resolve\(WINDOWS_NATIVE_BUILD_ROOT, arch, helper\.directory\)/);
  assert.match(script, /directory: 'windows-stt', project: 'CatsSttWindows\.csproj'/);
  assert.match(script, /directory: 'windows-desktop-control', project: 'CatsDesktopControlWindows\.csproj'/);
  assert.match(script, /`win-\$\{arch\}`/);
  // The output directory is asked of SwiftPM rather than reconstructed: a plain
  // build, a single --arch cross-build, and a multi-arch build each land
  // somewhere different, and guessing wrong fails after the compile succeeds,
  // which reads like a build error when it is really a copy error.
  assert.match(script, /--show-bin-path/);
  assert.match(script, /resolve\(await resolveSwiftBinPath\(packageRoot, swiftArgs\), 'cats-stt-macos'\)/);
  assert.equal(script.includes("'.build', 'apple', 'Products', 'Release'"), false);
  assert.match(script, /dotnet',\s*\[\s*'publish'/);
  assert.match(script, /'--self-contained',\s*'true'/);
  assert.match(linuxWrapper, /build-desktop-installer\.mjs --target linux/);
  assert.match(macosWrapper, /build-desktop-installer\.mjs --target macos/);
});

test('buildInstallerEnvironment drops empty-signing overrides instead of passing project-root-like paths', () => {
  const env = buildInstallerEnvironment({
    PATH: process.env.PATH,
    CSC_LINK: '',
    WIN_CSC_LINK: '',
    CSC_KEY_PASSWORD: '',
    WIN_CSC_KEY_PASSWORD: '',
    KEEP_ME: '1',
  });

  assert.equal(env.CSC_IDENTITY_AUTO_DISCOVERY, 'false');
  assert.equal(env.KEEP_ME, '1');
  assert.equal('CSC_LINK' in env, false);
  assert.equal('WIN_CSC_LINK' in env, false);
  assert.equal('CSC_KEY_PASSWORD' in env, false);
  assert.equal('WIN_CSC_KEY_PASSWORD' in env, false);
});

test('buildInstallerEnvironment preserves explicit signing credentials when provided', () => {
  const env = buildInstallerEnvironment({
    PATH: process.env.PATH,
    CSC_LINK: 'file:///tmp/macos-signing.p12',
    WIN_CSC_LINK: 'file:///tmp/windows-signing.p12',
    CSC_KEY_PASSWORD: 'mac-secret',
    WIN_CSC_KEY_PASSWORD: 'win-secret',
  });

  assert.equal(env.CSC_IDENTITY_AUTO_DISCOVERY, 'false');
  assert.equal(env.CSC_LINK, 'file:///tmp/macos-signing.p12');
  assert.equal(env.WIN_CSC_LINK, 'file:///tmp/windows-signing.p12');
  assert.equal(env.CSC_KEY_PASSWORD, 'mac-secret');
  assert.equal(env.WIN_CSC_KEY_PASSWORD, 'win-secret');
});

test('desktop packaging scripts keep icon selection outside the build flags', () => {
  assert.deepEqual(parsePackageDesktopArgs([]), {
    contentProfile: 'release',
    help: false,
    platform: 'all',
    outputDir: null,
    sidecarLayout: 'split',
  });
  assert.deepEqual(parsePackageDesktopArgs(['--platform', 'windows']), {
    contentProfile: 'release',
    help: false,
    platform: 'windows',
    outputDir: null,
    sidecarLayout: 'split',
  });
  assert.deepEqual(parsePackageDesktopArgs(['--platform', 'windows', '--sidecar-layout', 'bundle']), {
    contentProfile: 'release',
    help: false,
    platform: 'windows',
    outputDir: null,
    sidecarLayout: 'bundle',
  });

  assert.deepEqual(parseBuildDesktopInstallerArgs([], {}), {
    help: false,
    target: 'current',
    arch: null,
    format: null,
    sidecarLayout: 'split',
    skipMobile: false,
    releaseMode: false,
    previewMode: false,
    allowLocalSigning: false,
    publish: 'never',
    tag: '',
  });
  assert.deepEqual(
    parseBuildDesktopInstallerArgs(['--target', 'linux', '--arch', 'arm64', '--format', 'deb', '--sidecar-layout', 'bundle'], {}),
    {
      help: false,
      target: 'linux',
      arch: 'arm64',
      format: 'deb',
      sidecarLayout: 'bundle',
      skipMobile: false,
      releaseMode: false,
      previewMode: false,
      allowLocalSigning: false,
      publish: 'never',
      tag: '',
    },
  );
  assert.deepEqual(
    parseBuildDesktopInstallerArgs([], { CATS_DESKTOP_SIDECAR_LAYOUT: 'bundle' }),
    {
      help: false,
      target: 'current',
      arch: null,
      format: null,
      sidecarLayout: 'bundle',
      skipMobile: false,
      releaseMode: false,
      previewMode: false,
      allowLocalSigning: false,
      publish: 'never',
      tag: '',
    },
  );
  assert.deepEqual(
    parseBuildDesktopInstallerArgs(['--skip-mobile'], {}),
    {
      help: false,
      target: 'current',
      arch: null,
      format: null,
      sidecarLayout: 'split',
      skipMobile: true,
      releaseMode: false,
      previewMode: false,
      allowLocalSigning: false,
      publish: 'never',
      tag: '',
    },
  );
  assert.deepEqual(
    parseBuildDesktopInstallerArgs([], { CATS_SKIP_MOBILE: '1' }),
    {
      help: false,
      target: 'current',
      arch: null,
      format: null,
      sidecarLayout: 'split',
      skipMobile: true,
      releaseMode: false,
      previewMode: false,
      allowLocalSigning: false,
      publish: 'never',
      tag: '',
    },
  );
  assert.deepEqual(
    parseBuildDesktopInstallerArgs(['--no-skip-mobile'], { CATS_SKIP_MOBILE: 'true' }),
    {
      help: false,
      target: 'current',
      arch: null,
      format: null,
      sidecarLayout: 'split',
      skipMobile: false,
      releaseMode: false,
      previewMode: false,
      allowLocalSigning: false,
      publish: 'never',
      tag: '',
    },
  );
});

test('package-desktop requires prebuilt icon assets instead of regenerating them', async () => {
  const workingDir = await mkdtemp(join(tmpdir(), 'cats-package-icons-'));

  await assert.rejects(
    assertDesktopIconAssetsPresent(workingDir),
    /Missing required desktop icon asset: assets\/build\/icon\.png/,
  );

  const requiredPaths = resolveRequiredDesktopIconPaths(workingDir);
  for (const iconPath of requiredPaths) {
    await seedFile(
      iconPath,
      iconPath.endsWith('icon-manifest.json')
        ? JSON.stringify(createDesktopIconManifest(), null, 2)
        : 'icon',
    );
  }

  await assert.doesNotReject(assertDesktopIconAssetsPresent(workingDir));
});

test('package-desktop verifies the generated icon manifest matches packaged icon assets', async () => {
  const workingDir = await mkdtemp(join(tmpdir(), 'cats-package-icon-manifest-'));
  const requiredPaths = resolveRequiredDesktopIconPaths(workingDir);

  for (const iconPath of requiredPaths) {
    await seedFile(
      iconPath,
      iconPath.endsWith('icon-manifest.json')
        ? JSON.stringify(createDesktopIconManifest({
            tray: {
              default: 'assets/tray-icon.png',
              retina: 'assets/tray-icon@2x.png',
              template: 'assets/tray-iconTemplate.png',
            },
          }), null, 2)
        : 'icon',
    );
  }

  await assert.rejects(
    assertDesktopIconAssetsPresent(workingDir),
    /Desktop icon manifest is missing generated asset: assets\/tray-iconTemplate@2x\.png/u,
  );
});

test('stageDesktopPackagingOutputs writes staging manifests and shared assets', async () => {
  const workingDir = await mkdtemp(join(tmpdir(), 'cats-desktop-package-'));
  const packageRoot = join(workingDir, 'cats');
  const runtimeRoot = join(workingDir, 'cats-runtime');
  const outputRoot = join(workingDir, 'desktop-packaging');

  await seedFile(join(packageRoot, 'build', 'server', 'index.js'), 'export {};');
  await seedFile(join(packageRoot, 'build', 'renderer', 'index.html'), '<!doctype html>');
  await seedRendererNotices(join(packageRoot, 'build/renderer'));
  await seedFile(join(packageRoot, 'build', 'desktop', 'main.js'), 'export {};');
  await seedFile(join(packageRoot, 'build', 'desktop', 'preload.cjs'), 'module.exports = {};');
  await seedFile(join(packageRoot, 'package.json'), JSON.stringify({
    name: '@cats-inc/cats-platform',
    version: '0.1.0',
    type: 'module',
  }, null, 2));
  await seedWindowsSetupAssets(packageRoot);
  await seedUnixSetupAssets(packageRoot, 'linux');
  await seedUnixSetupAssets(packageRoot, 'macos');
  await seedRuntimeSidecar(runtimeRoot);

  const config = resolveDesktopHostConfig({
    env: {
      CATS_DESKTOP_APP_ENTRY: join(packageRoot, 'build', 'server', 'index.js'),
      CATS_DESKTOP_RUNTIME_ENTRY: join(runtimeRoot, 'build', 'runtime', 'index.js'),
      CATS_DESKTOP_RUNTIME_ROOT: runtimeRoot,
      CATS_DESKTOP_PACKAGING_OUTPUT_ROOT: outputRoot,
    },
    userDataDir: join(workingDir, 'user-data'),
    catsHomeDir: join(workingDir, '.cats'),
  });
  const marker = join(outputRoot, 'keep.txt');
  await seedFile(marker, 'previous stage');
  const rendererNotice = join(packageRoot, 'build/renderer/THIRD-PARTY-NOTICES.txt');
  const originalNotice = await readFile(rendererNotice);
  await rm(rendererNotice);
  await assert.rejects(stageDesktopPackagingOutputs(config, { outputRoot, platforms: ['windows'] }), /ENOENT/);
  assert.equal(await readFile(marker, 'utf8'), 'previous stage');
  await writeFile(rendererNotice, 'stale');
  await assert.rejects(stageDesktopPackagingOutputs(config, { outputRoot, platforms: ['windows'] }), /Renderer.*stale/);
  assert.equal(await readFile(marker, 'utf8'), 'previous stage');
  await writeFile(rendererNotice, originalNotice);
  const plan = await stageDesktopPackagingOutputs(config, {
    outputRoot,
    generatedAt: new Date('2026-03-24T12:05:00.000Z'),
    platforms: ['windows', 'linux'],
    apps: [createPinnedApp()],
    desktopGoogleClientId: 'publisher-desktop-client',
  });

  assert.deepEqual(JSON.parse(await readFile(join(plan.outputRoot, 'shared', 'cats-platform',
    'config', 'google-desktop-oauth.json'), 'utf8')), { clientId: 'publisher-desktop-client' });
  // SPEC-145 FR-A1: the feature pack lock ships beside the other Platform config.
  assert.deepEqual(JSON.parse(await readFile(join(plan.outputRoot, 'shared', 'cats-platform',
    'config', 'desktop-feature-packs.lock.json'), 'utf8')), { schemaVersion: 1, packs: [] });
  assert.ok(plan.targets.every((target) => target.artifacts.some((artifact) =>
    artifact.id === 'desktop-google-oauth-config')));

  const bundle = JSON.parse(await readFile(join(plan.outputRoot, 'shared', 'official-apps', 'bundle.lock.json'), 'utf8'));
  assert.deepEqual(bundle.apps, plan.apps);
  assert.equal(bundle.apps[0].version, '0.1.0');
  assert.equal(bundle.apps[0].artifact, 'cats.usage-0.1.0.catsapp');
  assert.equal(sha256(await readFile(join(plan.outputRoot, 'shared', 'official-apps', bundle.apps[0].artifact))), createPinnedApp().sha256);
  await access(join(plan.outputRoot, 'shared', 'app-sidecar', 'packages', 'app-sdk', 'browser.js'));
  const knowledge = await loadCatlasKnowledge({
    filePath: join(plan.outputRoot, 'shared', 'cats-platform', 'config', 'catlas-knowledge.json'),
    locale: 'zh-TW',
  });
  assert.equal(knowledge.status, 'ready');
  assert.match(knowledge.bundle.entries[0].content, /工作階段/u);
  const orchestratorKnowledge = await loadProductKnowledge({
    filePath: join(plan.outputRoot, 'shared', 'cats-platform', 'config', 'orchestrator-knowledge.json'),
    locale: 'zh-TW', capabilities: ['orchestrator-context-v1'],
  });
  assert.equal(orchestratorKnowledge.status, 'ready');
  assert.match(orchestratorKnowledge.bundle.entries[0].content, /協調目前已授權的目標/u);

  assert.deepEqual(plan.sidecarLayout, {
    app: 'split',
    runtime: 'split',
  });
  assert.equal(plan.targets.every((target) => target.platform !== 'macos'), true);
  await access(join(plan.outputRoot, 'desktop-package-plan.json'));
  await access(join(plan.outputRoot, 'shared', 'build', 'server', 'index.js'));
  await access(join(plan.outputRoot, 'shared', 'build', 'renderer', 'index.html'));
  for (const name of ['THIRD-PARTY-NOTICES.txt', 'THIRD-PARTY-NOTICES.json']) {
    assert.deepEqual(await readFile(join(plan.outputRoot, 'shared/build/renderer', name)),
      await readFile(join(packageRoot, 'build/renderer', name)));
  }
  await access(join(plan.outputRoot, 'shared', 'app-sidecar', 'package.json'));
  await access(join(plan.outputRoot, 'shared', 'app-sidecar', 'node_modules', 'js-yaml', 'package.json'));
  await access(join(plan.outputRoot, 'shared', 'app-sidecar', 'node_modules', 'argparse', 'package.json'));
  await access(join(plan.outputRoot, 'shared', 'app-sidecar', 'node_modules', 'fflate', 'package.json'));
  // Companion images: sharp, its runtime dependencies and the natives for each staged OS.
  for (const dependency of ['sharp', '@img/colour', 'detect-libc', ...imageNativePackages(plan.targets.map((target) => target.platform))]) {
    await access(join(plan.outputRoot, 'shared', 'app-sidecar', 'node_modules', dependency, 'package.json'));
  }
  await access(join(plan.outputRoot, 'shared', 'build', 'desktop', 'main.js'));
  await access(join(plan.outputRoot, 'shared', 'build', 'desktop', 'preload.cjs'));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'build', 'runtime', 'index.js'));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'package.json'));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'public', 'provider-setup.html'));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'runtime-skills', 'README.md'));
  assert.equal(plan.contentProfile, 'release');
  assert.deepEqual(JSON.parse(await readFile(join(plan.outputRoot, 'shared', 'cats-runtime', 'runtime-skills', 'content-profile.json'), 'utf8')), { schemaVersion: 1, profile: 'release' });
  await assert.rejects(access(join(plan.outputRoot, 'shared', 'cats-runtime', 'runtime-skills', 'preview')));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'runtime-skills', 'chat', 'fixture-product', 'SKILL.md'));
  await assert.rejects(access(join(plan.outputRoot, 'shared', 'cats-runtime', 'skills')), { code: 'ENOENT' });
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'config', 'management.yaml.example'));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'config', 'providers.yaml.example'));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'config', 'curated-model-catalogs.yaml.example'));
  await smokeStagedCatalog(join(plan.outputRoot, 'shared', 'cats-runtime'));
  assert.deepEqual(await readFile(join(plan.outputRoot, 'shared/app-sidecar/LICENSE')),
    await readFile(join(packageRoot, 'LICENSE')));
  assert.deepEqual(await readFile(join(plan.outputRoot, 'shared/cats-runtime/LICENSE')),
    await readFile(join(runtimeRoot, 'LICENSE')));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'node_modules', 'yaml', 'package.json'));
  await assert.rejects(
    access(join(plan.outputRoot, 'shared', 'cats-runtime', 'node_modules', 'vitest', 'package.json')),
    /ENOENT/,
  );
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Node.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-GitHubCli.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Git.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Setup-NodeGlobalPrefix.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', '_NpmCliInstaller.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Codex.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Antigravity.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Grok.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Copilot.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-OpenCode.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-KiloCli.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Auggie.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Pi.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-ClaudeCode.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-CursorAgent.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Goose.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Junie.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-KiroCli.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Install-Ollama.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', 'Check-WindowsSetupReadiness.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'windows', '_HiddenProcess.ps1'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-node.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-github-cli.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-git.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'setup-node-global-prefix.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-codex.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-antigravity.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-grok.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-copilot.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-opencode.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-kilo.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-auggie.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-pi.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-claude-code.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-cursor-agent.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-goose.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-junie.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'install-kiro-cli.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'check-installation.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'provider-cli-common.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'linux', 'node-cli-common.sh'));
  await access(join(plan.outputRoot, 'shared', 'setup-assets', 'manifest.json'));
  await access(join(plan.outputRoot, 'targets', 'windows-x64', 'installer-manifest.json'));
  await access(join(plan.outputRoot, 'targets', 'linux-x64', 'installer-manifest.json'));

  const assetMap = JSON.parse(await readFile(
    join(plan.outputRoot, 'shared', 'asset-map.json'),
    'utf8',
  ));
  assert.deepEqual(assetMap.sidecarLayout, {
    app: 'split',
    runtime: 'split',
  });
  assert.equal(
    assetMap.assets.some(
      (asset) => asset.target === 'shared/build/server/index.js'
        && asset.source.replace(/\\/g, '/').endsWith('/server/index.js'),
    ),
    true,
  );
  assert.equal(
    assetMap.assets.some(
      (asset) => asset.target === 'shared/cats-runtime/build/runtime/index.js'
        && asset.source.replace(/\\/g, '/').endsWith('cats-runtime/build/runtime/index.js'),
    ),
    true,
  );

  const targetManifest = JSON.parse(await readFile(
    join(plan.outputRoot, 'targets', 'windows-x64', 'installer-manifest.json'),
    'utf8',
  ));
  const linuxTargetManifest = JSON.parse(await readFile(
    join(plan.outputRoot, 'targets', 'linux-x64', 'installer-manifest.json'),
    'utf8',
  ));
  assert.equal(targetManifest.target.platform, 'windows');
  assert.deepEqual(targetManifest.sidecarLayout, {
    app: 'split',
    runtime: 'split',
  });
  assert.equal(linuxTargetManifest.target.platform, 'linux');
  assert.equal(targetManifest.updates.provider, 'github_release');
  assert.equal(targetManifest.updates.channel, 'stable');
  assert.equal(targetManifest.updates.autoDownload, false);
  assert.equal(targetManifest.updates.requiresReleaseDescriptor, true);
  assert.equal(targetManifest.updates.autoCheckOnStartup, config.update.checkOnStartup);
  assert.equal(targetManifest.target.artifactBaseName, 'cats-windows-x64');
  assert.equal(targetManifest.installer.providerSetup.capabilityPacks[0].id, 'api_baseline');
  assert.equal(
    targetManifest.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'opencode'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-opencode-native-installer')
        && provider.currentHome.includes('Install-OpenCode'),
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'kilo'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-kilo-native-installer')
        && provider.currentHome.includes('Install-KiloCli'),
    ),
    true,
  );
  const targetLocalProviders = targetManifest.installer.providerSetup.localProviders.map(
    (provider) => provider.id,
  );
  assert.equal(
    targetLocalProviders.indexOf('kilo'),
    targetLocalProviders.indexOf('opencode') + 1,
  );
  assert.equal(
    targetManifest.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'kiro'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true,
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'goose'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.helperIds.includes('windows-goose-native-installer'),
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'junie'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.currentHome.includes('Install-Junie'),
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'ollama'
        && provider.pack === 'local_model_pack'
        && provider.deliveryPhase === 'initial_packaged_path'
        && provider.bundledInCurrentInstaller === true
        && provider.currentHome === 'cats-platform/scripts/windows/Install-Ollama.ps1',
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-claude-native-installer'
        && helper.packagedRelativePath === 'desktop/setup-assets/windows/Install-ClaudeCode.ps1'
        && helper.supportsForce === true,
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-cursor-native-installer'
        && helper.packagedRelativePath === 'desktop/setup-assets/windows/Install-CursorAgent.ps1'
        && helper.supportsUpgrade === true,
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-goose-native-installer'
        && helper.packagedRelativePath === 'desktop/setup-assets/windows/Install-Goose.ps1'
        && helper.supportsForce === true,
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-junie-native-installer'
        && helper.packagedRelativePath === 'desktop/setup-assets/windows/Install-Junie.ps1'
        && helper.supportsUpgrade === true,
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-opencode-native-installer'
        && helper.packagedRelativePath === 'desktop/setup-assets/windows/Install-OpenCode.ps1'
        && helper.supportsUpgrade === true,
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-kiro-native-installer'
        && helper.packagedRelativePath === 'desktop/setup-assets/windows/Install-KiroCli.ps1'
        && helper.platform === 'windows',
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-ollama-local-model-installer'
        && helper.packagedRelativePath === 'desktop/setup-assets/windows/Install-Ollama.ps1'
        && helper.supportsForce === true,
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-goose-native-installer',
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-junie-native-installer',
    ),
    true,
  );
  assert.equal(
    targetManifest.installer.providerSetup.prioritizedAssets.some(
      (asset) => asset.id === 'windows-ollama-local-model-installer',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'app-package-manifest' && artifact.role === 'app_server',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'runtime-package-manifest' && artifact.role === 'runtime_sidecar',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'runtime-setup-ui' && artifact.role === 'runtime_sidecar',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'runtime-skills' && artifact.role === 'runtime_sidecar',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'runtime-dependencies' && artifact.role === 'runtime_sidecar',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-npm-prefix-helper-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-opencode-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-claude-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-cursor-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-goose-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-junie-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-kiro-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-ollama-local-model-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-setup-assets-manifest' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-setup-readiness-audit-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-hidden-process-support-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTargetManifest.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'opencode'
        && provider.platform === 'linux'
        && provider.helperIds.includes('linux-opencode-native-installer'),
    ),
    true,
  );
  assert.equal(
    linuxTargetManifest.installer.providerSetup.localProviders.some(
      (provider) => provider.id === 'kiro'
        && provider.platform === 'linux'
        && provider.helperIds.includes('linux-kiro-native-installer'),
    ),
    true,
  );
  assert.equal(
    linuxTargetManifest.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'linux-install-readiness-audit'
        && helper.packagedRelativePath === 'desktop/setup-assets/linux/check-installation.sh',
    ),
    true,
  );
  assert.equal(
    linuxTargetManifest.installer.providerSetup.helperCatalog.some(
      (helper) => helper.id === 'windows-install-readiness-audit',
    ),
    false,
  );
  assert.equal(
    linuxTargetManifest.artifacts.some(
      (artifact) => artifact.id === 'linux-setup-assets-manifest' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTargetManifest.artifacts.some(
      (artifact) => artifact.id === 'linux-opencode-native-installer-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTargetManifest.artifacts.some(
      (artifact) => artifact.id === 'linux-provider-cli-common-support-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTargetManifest.artifacts.some(
      (artifact) => artifact.id === 'linux-node-cli-common-support-script' && artifact.role === 'setup_asset',
    ),
    true,
  );
  assert.equal(
    linuxTargetManifest.artifacts.some(
      (artifact) => artifact.id === 'windows-opencode-native-installer-script' && artifact.role === 'setup_asset',
    ),
    false,
  );
});

test('stageDesktopPackagingOutputs replaces preview assets as release, records exact knowledge identities and preserves the stage on invalid metadata', async (t) => {
  const workingDir = await mkdtemp(join(tmpdir(), 'cats-profile-restage-'));
  t.after(() => rm(workingDir, { recursive: true, force: true }));
  const packageRoot = join(workingDir, 'cats');
  const runtimeRoot = join(workingDir, 'cats-runtime');
  const outputRoot = join(workingDir, 'stage');
  await seedFile(join(packageRoot, 'build', 'server', 'index.js'), 'export {};');
  await seedFile(join(packageRoot, 'build', 'renderer', 'index.html'), '<!doctype html>');
  await seedRendererNotices(join(packageRoot, 'build/renderer'));
  await seedFile(join(packageRoot, 'build', 'desktop', 'main.js'), 'export {};');
  await seedFile(join(packageRoot, 'build', 'desktop', 'preload.cjs'), 'module.exports = {};');
  await seedFile(join(packageRoot, 'package.json'), '{"name":"@cats-inc/cats-platform","type":"module"}');
  await seedWindowsSetupAssets(packageRoot);
  await seedFile(join(packageRoot, 'config/desktop-plugins.lock.json'), await readFile(new URL('../config/desktop-plugins.lock.json', import.meta.url)));
  await seedFile(join(packageRoot, 'vendor/agency-agents-0.1.0.catsplugin'), await readFile(new URL('../vendor/agency-agents-0.1.0.catsplugin', import.meta.url)));
  await seedRuntimeSidecar(runtimeRoot);
  const config = resolveDesktopHostConfig({ env: {
    CATS_DESKTOP_APP_ENTRY: join(packageRoot, 'build', 'server', 'index.js'),
    CATS_DESKTOP_RUNTIME_ENTRY: join(runtimeRoot, 'build', 'runtime', 'index.js'),
    CATS_DESKTOP_RUNTIME_ROOT: runtimeRoot,
  }, userDataDir: join(workingDir, 'profile'), catsHomeDir: join(workingDir, '.cats') });
  const skillRoot = join(outputRoot, 'shared', 'cats-runtime', 'runtime-skills');
  const identities = new Map();
  const unstaged = createDesktopPackagingPlan(config, { outputRoot, platforms: ['windows'] });
  assert.ok(unstaged.targets.every(target => target.artifacts.every(artifact => !artifact.knowledge)));
  for (const contentProfile of ['preview', 'release']) {
    const plan = await stageDesktopPackagingOutputs(config, { outputRoot, platforms: ['windows'], contentProfile });
    assert.equal(plan.contentProfile, contentProfile);
    const pluginBundle = JSON.parse(await readFile(join(outputRoot, 'shared/bundled-plugins/bundle.json'), 'utf8'));
    assert.equal(pluginBundle.profile, contentProfile);
    assert.deepEqual(pluginBundle.plugins, plan.plugins);
    assert.equal(plan.plugins.length, contentProfile === 'preview' ? 1 : 0);
    if (contentProfile === 'preview') {
      const bytes = await readFile(join(outputRoot, 'shared/bundled-plugins', plan.plugins[0].artifact));
      assert.equal(sha256(bytes), plan.plugins[0].sha256);
    } else await assert.rejects(access(join(outputRoot, 'shared/bundled-plugins/agency-agents-0.1.0.catsplugin')));
    assert.equal(JSON.parse(await readFile(join(skillRoot, 'content-profile.json'), 'utf8')).profile, contentProfile);
    if (contentProfile === 'preview') {
      assert.equal(await readFile(join(skillRoot, 'preview', 'fixture-preview', 'references', 'workflow.md'), 'utf8'), 'Preview resource');
      await seedFile(join(skillRoot, 'preview', 'stale', 'secret.txt'), 'stale preview bytes');
    } else {
      await assert.rejects(access(join(skillRoot, 'preview')));
    }
    await access(join(skillRoot, 'chat', 'fixture-product', 'SKILL.md'));
    assert.equal((await loadCatlasKnowledge({
      filePath: join(outputRoot, 'shared', 'cats-platform', 'config', 'catlas-knowledge.json'), locale: 'en',
    })).status, 'ready');
    assert.equal((await loadProductKnowledge({
      filePath: join(outputRoot, 'shared', 'cats-platform', 'config', 'orchestrator-knowledge.json'),
      locale: 'en', capabilities: ['orchestrator-context-v1'],
    })).status, 'ready');
    const assetMap = JSON.parse(await readFile(join(outputRoot, 'shared/asset-map.json'), 'utf8'));
    const savedPlan = JSON.parse(await readFile(join(outputRoot, 'desktop-package-plan.json'), 'utf8'));
    for (const role of ['catlas', 'orchestrator']) {
      const relativePath = `shared/cats-platform/config/${role}-knowledge.json`;
      const bytes = await readFile(join(outputRoot, relativePath));
      assert.deepEqual(bytes, await readFile(join(packageRoot, `config/${role}-knowledge.json`)));
      const raw = JSON.parse(bytes.toString('utf8'));
      const identity = { schemaVersion: raw.schemaVersion, revision: raw.revision, sha256: sha256(bytes), bytes: bytes.length };
      assert.deepEqual(assetMap.assets.find(asset => asset.target === relativePath).knowledge, identity);
      for (const target of plan.targets) {
        assert.deepEqual(target.artifacts.find(artifact => artifact.relativePath === relativePath).knowledge, identity);
        const manifest = JSON.parse(await readFile(join(target.stageDirectory, 'installer-manifest.json'), 'utf8'));
        assert.deepEqual(manifest.artifacts.find(artifact => artifact.relativePath === relativePath).knowledge, identity);
        assert.deepEqual(savedPlan.targets.find(row => row.id === target.id).artifacts.find(artifact => artifact.relativePath === relativePath).knowledge, identity);
      }
      const loaded = await loadProductKnowledge({ filePath: join(outputRoot, relativePath), locale: 'zh-TW',
        capabilities: [role === 'catlas' ? 'code-entry-v1' : 'orchestrator-context-v1'] });
      assert.equal(loaded.status, 'ready');
      assert.equal(loaded.bundle.digest, identity.sha256);
      if (contentProfile === 'preview') identities.set(role, identity);
      else assert.deepEqual(identity, identities.get(role));
    }
  }
  const marker = join(outputRoot, 'preserve.txt');
  await writeFile(marker, 'existing release stage');
  const pluginLock = join(packageRoot, 'config/desktop-plugins.lock.json');
  const originalLock = await readFile(pluginLock);
  const invalidLock = JSON.parse(originalLock.toString('utf8')); invalidLock.plugins[0].sha256 = '0'.repeat(64);
  await writeFile(pluginLock, JSON.stringify(invalidLock));
  await assert.rejects(stageDesktopPackagingOutputs(config, { outputRoot, platforms: ['windows'], contentProfile: 'preview' }), /Unsupported Desktop Plugin/);
  assert.equal(await readFile(marker, 'utf8'), 'existing release stage');
  await writeFile(pluginLock, originalLock);
  const source = join(packageRoot, 'config/catlas-knowledge.json');
  const original = await readFile(source);
  const valid = JSON.parse(original.toString('utf8'));
  for (const invalid of [Buffer.from([0xff]), Buffer.from('{broken'), Buffer.alloc(128 * 1024 + 1),
    ...[{ schemaVersion: 99 }, { revision: '../bad' }, { platformRange: '999.x' },
      { requiredCapabilities: ['unavailable'] }, { entries: [] }].map(override => Buffer.from(JSON.stringify({ ...valid, ...override })))]) {
    await writeFile(source, invalid);
    await assert.rejects(stageDesktopPackagingOutputs(config, { outputRoot, platforms: ['windows'] }), /valid knowledge metadata/u);
    assert.equal(await readFile(marker, 'utf8'), 'existing release stage');
    assert.deepEqual(await readFile(join(outputRoot, 'shared/cats-platform/config/catlas-knowledge.json')), original);
  }
});

test('stageDesktopPackagingOutputs honors bundle layout for both app and runtime sidecars', async (t) => {
  const workingDir = await mkdtemp(join(tmpdir(), 'cats-desktop-package-bundle-'));
  t.after(() => rm(workingDir, { recursive: true, force: true }));
  const packageRoot = join(workingDir, 'cats');
  const runtimeRoot = join(workingDir, 'cats-runtime');
  const outputRoot = join(workingDir, 'desktop-packaging');

  await seedFile(join(packageRoot, 'build', 'server', 'index.js'), 'export const layout = "split-app";');
  await seedPlatformServerBundle(packageRoot, 'export const layout = "bundle-app";');
  await seedFile(join(packageRoot, 'build', 'renderer', 'index.html'), '<!doctype html>');
  await seedRendererNotices(join(packageRoot, 'build/renderer'));
  await seedFile(join(packageRoot, 'build', 'desktop', 'main.js'), 'export {};');
  await seedFile(join(packageRoot, 'build', 'desktop', 'preload.cjs'), 'module.exports = {};');
  await seedFile(join(packageRoot, 'package.json'), JSON.stringify({
    name: '@cats-inc/cats-platform',
    version: '0.1.0',
    type: 'module',
  }, null, 2));
  await seedWindowsSetupAssets(packageRoot);
  await seedRuntimeSidecar(runtimeRoot);
  await seedFile(join(runtimeRoot, 'build', 'runtime', 'index.js'), 'export const layout = "split-runtime";');
  await seedRuntimeBundle(runtimeRoot, 'export const layout = "bundle-runtime";');

  const config = resolveDesktopHostConfig({
    env: {
      CATS_DESKTOP_APP_ENTRY: join(packageRoot, 'build', 'server', 'index.js'),
      CATS_DESKTOP_RUNTIME_ENTRY: join(runtimeRoot, 'build', 'runtime', 'index.js'),
      CATS_DESKTOP_RUNTIME_ROOT: runtimeRoot,
      CATS_DESKTOP_PACKAGING_OUTPUT_ROOT: outputRoot,
    },
    userDataDir: join(workingDir, 'user-data'),
    catsHomeDir: join(workingDir, '.cats'),
  });
  const plan = await stageDesktopPackagingOutputs(config, {
    generatedAt: new Date('2026-03-24T12:05:00.000Z'),
    outputRoot,
    platforms: ['windows'],
    sidecarLayout: 'bundle',
  });

  assert.deepEqual(plan.sidecarLayout, {
    app: 'bundle',
    runtime: 'bundle',
  });
  assert.equal(
    await readFile(join(plan.outputRoot, 'shared', 'build', 'server', 'index.js'), 'utf8'),
    'export const layout = "bundle-app";',
  );
  assert.equal(
    await readFile(join(plan.outputRoot, 'shared', 'cats-runtime', 'build', 'runtime', 'index.js'), 'utf8'),
    'export const layout = "bundle-runtime";',
  );
  await smokeStagedCatalog(join(plan.outputRoot, 'shared', 'cats-runtime'));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'node_modules', 'playwright-core', 'package.json'));
  await access(join(plan.outputRoot, 'shared', 'app-sidecar', 'node_modules', 'fflate', 'package.json'));
  await access(join(plan.outputRoot, 'shared', 'cats-runtime', 'node_modules', 'yaml', 'package.json'));
  await assert.rejects(
    access(join(plan.outputRoot, 'shared', 'cats-runtime', 'node_modules', 'hono', 'package.json')),
    /ENOENT/,
  );

  const assetMap = JSON.parse(await readFile(
    join(plan.outputRoot, 'shared', 'asset-map.json'),
    'utf8',
  ));
  const targetManifest = JSON.parse(await readFile(
    join(plan.outputRoot, 'targets', 'windows-x64', 'installer-manifest.json'),
    'utf8',
  ));
  assert.deepEqual(targetManifest.sidecarLayout, {
    app: 'bundle',
    runtime: 'bundle',
  });
  assert.deepEqual(assetMap.sidecarLayout, {
    app: 'bundle',
    runtime: 'bundle',
  });
  assert.equal(
    assetMap.assets.some(
      (asset) => asset.target === 'shared/build/server/index.js'
        && asset.source.replace(/\\/g, '/').endsWith('/server-bundle/index.js'),
    ),
    true,
  );
  assert.equal(
    assetMap.assets.some(
      (asset) => asset.target === 'shared/cats-runtime/build/runtime/index.js'
        && asset.source.replace(/\\/g, '/').endsWith('cats-runtime/build/runtime-bundle/index.js'),
    ),
    true,
  );
  assert.equal(
    targetManifest.artifacts.some(
      (artifact) => artifact.id === 'runtime-external-dependencies'
        && artifact.relativePath === 'shared/cats-runtime/node_modules/playwright-core/package.json',
    ),
    true,
  );
  for (const file of ['LICENSE', 'THIRD-PARTY-NOTICES.txt', 'THIRD-PARTY-NOTICES.json']) {
    const source = file === 'LICENSE' ? join(runtimeRoot, file) : join(runtimeRoot, 'build/runtime-bundle', file);
    const target = file === 'LICENSE' ? join(outputRoot, 'shared/cats-runtime', file)
      : join(outputRoot, 'shared/cats-runtime/build/runtime', file);
    const original = await readFile(source);
    assert.deepEqual(await readFile(target), original);
    await rm(source);
    await assert.rejects(stageDesktopPackagingOutputs(config, {
      outputRoot, platforms: ['windows'], sidecarLayout: 'bundle',
    }), /ENOENT/);
    assert.deepEqual(await readFile(target), original, 'failed preflight preserves the previous stage');
    await writeFile(source, original);
  }
});

test('stageDesktopPackagingOutputs fails when cats-runtime sidecar build is missing', async () => {
  const workingDir = await mkdtemp(join(tmpdir(), 'cats-desktop-package-missing-runtime-'));
  const packageRoot = join(workingDir, 'cats');
  const runtimeRoot = join(workingDir, 'cats-runtime');
  const outputRoot = join(workingDir, 'desktop-packaging');

  await seedFile(join(packageRoot, 'build', 'server', 'index.js'), 'export {};');
  await seedFile(join(packageRoot, 'build', 'renderer', 'index.html'), '<!doctype html>');
  await seedRendererNotices(join(packageRoot, 'build/renderer'));
  await seedFile(join(packageRoot, 'build', 'desktop', 'main.js'), 'export {};');
  await seedFile(join(packageRoot, 'build', 'desktop', 'preload.cjs'), 'module.exports = {};');
  await seedFile(join(packageRoot, 'package.json'), JSON.stringify({
    name: '@cats-inc/cats-platform',
    version: '0.1.0',
    type: 'module',
  }, null, 2));
  await seedWindowsSetupAssets(packageRoot);
  await mkdir(runtimeRoot, { recursive: true });

  const config = resolveDesktopHostConfig({
    env: {
      CATS_DESKTOP_APP_ENTRY: join(packageRoot, 'build', 'server', 'index.js'),
      CATS_DESKTOP_RUNTIME_ENTRY: join(runtimeRoot, 'build', 'runtime', 'index.js'),
      CATS_DESKTOP_RUNTIME_ROOT: runtimeRoot,
      CATS_DESKTOP_PACKAGING_OUTPUT_ROOT: outputRoot,
    },
    userDataDir: join(workingDir, 'user-data'),
    catsHomeDir: join(workingDir, '.cats'),
  });

  await assert.rejects(
    stageDesktopPackagingOutputs(config, {
      generatedAt: new Date('2026-03-24T12:05:00.000Z'),
      platforms: ['windows'],
    }),
    /requires the requested cats-runtime sidecar layout \(split\)/,
  );
});

test('NSIS installer.nsh provides an uninstaller page for optional user-data removal', async () => {
  const nsh = await readFile(
    join(process.cwd(), 'assets', 'build', 'installer.nsh'),
    'utf8',
  );

  assert.match(nsh, /UninstPage custom un\.UserDataRemovalPage un\.UserDataRemovalPageLeave/);
  assert.match(nsh, /nsDialogs::Create 1018/);
  assert.match(nsh, /NSD_CreateCheckbox/);
  assert.match(nsh, /RemoveUserDataCheckbox/);
  assert.match(nsh, /RemoveUserDataState/);
  assert.match(nsh, /\$PROFILE\\\.cats/);
  assert.match(nsh, /!insertmacro removeDataRoot "\$PROFILE\\\.cats"/);
  assert.match(nsh, /!insertmacro removeDataRoot "\$APPDATA\\Cats"/);
  assert.match(nsh, /customUnInstall/);
  // A per-machine install would remove another account's data: customUnInit,
  // which runs after initMultiUser, makes its uninstall skip the page.
  assert.match(nsh, /Function un\.UserDataRemovalPage\s+\$\{If\} \$RemoveUserDataPerUser != "1"\s+Abort/);
  assert.match(nsh, /!macro customUnInit\s+StrCpy \$RemoveUserDataPerUser "1"\s+\$\{If\} \$installMode == "all"\s+StrCpy \$RemoveUserDataPerUser ""/);
});

test('NSIS user-data removal never follows a junction or symlink', async () => {
  const nsh = await readFile(
    join(process.cwd(), 'assets', 'build', 'installer.nsh'),
    'utf8',
  );
  const code = nsh.split('\n').filter((line) => !line.trimStart().startsWith(';')).join('\n');

  // NSIS's RMDir /r enters reparse points and empties their targets, for
  // example a junctioned node_modules inside an agent workspace under ~/.cats.
  assert.doesNotMatch(code, /RMDir \/r/);
  const remove = nsh.match(/!macro removeDataRoot DIR([\s\S]*?)!macroend/)?.[1] ?? '';
  assert.match(remove, /GetFileAttributesW\(w "\$\{DIR\}"\) i \.R0'[\s\S]*IntOp \$R0 \$R0 & 0x400/);
  assert.match(remove, /\$\{If\} \$R0 != 0\s+RMDir "\$\{DIR\}"\s+\$\{Else\}/);
  // The path reaches cmd through a variable, so % and ! in it are never expanded.
  assert.match(
    remove,
    /SetEnvironmentVariableW\(w "CATS_REMOVE_ROOT", w "\$\{DIR\}"\) i \.R0'\s+nsExec::Exec '"\$SYSDIR\\cmd\.exe" \/d \/v:off \/c rd \/s \/q "%CATS_REMOVE_ROOT%"'\s+Pop \$R0/,
  );
});

test('NSIS customUnInstall keeps user-data removals inside the RemoveUserDataState gate', async () => {
  const nsh = await readFile(
    join(process.cwd(), 'assets', 'build', 'installer.nsh'),
    'utf8',
  );

  const macroMatch = nsh.match(/!macro customUnInstall([\s\S]*?)!macroend/);
  assert.ok(macroMatch, 'customUnInstall macro must exist');
  const macroBody = macroMatch[1];

  const conditionalMatch = macroBody.match(
    /\$\{If\} \$RemoveUserDataState == \$\{BST_CHECKED\}([\s\S]*?)\$\{EndIf\}/,
  );
  assert.ok(conditionalMatch, 'RemoveUserDataState gate must exist');
  const conditionalBody = conditionalMatch[1];

  // Both Cats userData (Chromium localStorage/IndexedDB) and the home-dir
  // .cats tree (sessions/state) must only be deleted when the user opts in;
  // installer-driven upgrades run the old uninstaller silently and would
  // otherwise reset Guide Cat placement, sidecarSeen, etc. on every upgrade.
  assert.match(conditionalBody, /!insertmacro removeDataRoot "\$APPDATA\\Cats"/);
  assert.match(conditionalBody, /!insertmacro removeDataRoot "\$PROFILE\\\.cats"/);

  const before = macroBody.slice(0, macroMatch[1].indexOf(conditionalMatch[0]));
  const after = macroBody.slice(
    macroMatch[1].indexOf(conditionalMatch[0]) + conditionalMatch[0].length,
  );
  assert.equal(/removeDataRoot|RMDir/.test(before), false, 'no removal outside the gate (before)');
  assert.equal(/removeDataRoot|RMDir/.test(after), false, 'no removal outside the gate (after)');
  // Defense in depth: the gate also sits inside the not-an-update, per-user guard.
  assert.match(
    macroBody,
    /\$\{IfNot\} \$\{isUpdated\}\s+\$\{AndIf\} \$installMode != "all"[\s\S]*\$\{If\} \$RemoveUserDataState == \$\{BST_CHECKED\}/,
  );
  // Anything left behind, for example files another program still holds, is reported.
  for (const root of ['$APPDATA\\Cats', '$PROFILE\\.cats', '$LOCALAPPDATA\\cats-updater']) {
    assert.ok(macroBody.includes(`!insertmacro noteDataRootLeft "${root}"`), root);
  }
  assert.match(macroBody, /MessageBox MB_OK\|MB_ICONEXCLAMATION "[^"]*\$RemoveUserDataLeft[^"]*" \/SD IDOK/);
});

test('NSIS user-data removal UI names both data roots Cats actually deletes', async () => {
  const nsh = await readFile(
    join(process.cwd(), 'assets', 'build', 'installer.nsh'),
    'utf8',
  );

  const checkboxMatch = nsh.match(/NSD_CreateCheckbox[^"\n]*"([^"]+)"/);
  assert.ok(checkboxMatch, 'NSD_CreateCheckbox must declare a label');
  const checkboxLabel = checkboxMatch[1];
  // Label must call out both roots so the user understands what they
  // are agreeing to before they tick the box.
  assert.match(checkboxLabel, /%APPDATA%\\Cats/);
  assert.match(checkboxLabel, /%USERPROFILE%\\\.cats/);

  // Description label that introduces the choice should explain both roots
  // too, since the checkbox alone is too short to convey what each holds.
  const descriptionMatch = nsh.match(/NSD_CreateLabel[^"\n]*"([^"]+)"/);
  assert.ok(descriptionMatch, 'NSD_CreateLabel must declare description text');
  const descriptionLabel = descriptionMatch[1];
  assert.match(descriptionLabel, /%APPDATA%\\Cats/);
  assert.match(descriptionLabel, /%USERPROFILE%\\\.cats/);
});

test('NSIS $APPDATA\\Cats path stays in sync with DESKTOP_USER_DATA_DIR_NAME', async () => {
  const nsh = await readFile(
    join(process.cwd(), 'assets', 'build', 'installer.nsh'),
    'utf8',
  );
  const config = await readFile(
    join(process.cwd(), 'desktop', 'host', 'config.ts'),
    'utf8',
  );

  const constantMatch = config.match(
    /export const DESKTOP_USER_DATA_DIR_NAME = '([^']+)'/,
  );
  assert.ok(constantMatch, 'DESKTOP_USER_DATA_DIR_NAME constant must exist');
  const dirName = constantMatch[1];
  assert.equal(dirName, 'Cats', 'guard against silent rename');

  // Every NSIS reference to %APPDATA%\<dir> must use the same dir name as
  // the constant Electron uses to derive userData via app.setPath.
  const escaped = dirName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  assert.match(nsh, new RegExp(`\\$APPDATA\\\\${escaped}\\b`));
  assert.match(nsh, new RegExp(`%APPDATA%\\\\${escaped}\\b`));
});

test('NSIS uninstall removes this install\'s Start at login entry, but never during an update', async () => {
  const nsh = await readFile(join(process.cwd(), 'assets', 'build', 'installer.nsh'), 'utf8');
  const startup = await readFile(join(process.cwd(), 'desktop', 'host', 'desktopStartup.ts'), 'utf8');
  const name = startup.match(/export const DESKTOP_WINDOWS_LOGIN_ITEM_NAME = '([^']+)'/)?.[1];
  assert.equal(name, 'Cats', 'guard against silent rename');

  // Installing over a copy runs the old uninstaller with --updated, and a
  // per-machine uninstall acts for another account: both keep the entry.
  const macroBody = nsh.match(/!macro customUnInstall([\s\S]*?)!macroend/)?.[1] ?? '';
  assert.match(
    macroBody,
    new RegExp(`\\$\\{IfNot\\} \\$\\{isUpdated\\}\\s+\\$\\{AndIf\\} \\$installMode != "all"\\s+!insertmacro removeLoginEntry "\\$\\{CATS_RUN_KEY\\}" "\\$\\{CATS_APPROVED_KEY\\}" "${name}"`),
  );
  assert.match(nsh, /!define CATS_RUN_KEY "Software\\Microsoft\\Windows\\CurrentVersion\\Run"/);
  assert.match(nsh, /!define CATS_APPROVED_KEY "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run"/);
  // Only a value that starts this installation's executable is deleted, with
  // the StartupApproved value of the same name.
  const entry = nsh.match(/!macro removeLoginEntry RUN_KEY APPROVED_KEY NAME([\s\S]*?)!macroend/)?.[1];
  assert.ok(entry, 'removeLoginEntry macro must exist');
  assert.match(
    entry,
    /\$\{If\} \$R0 == '"\$INSTDIR\\'\s+ClearErrors\s+DeleteRegValue HKCU "\$\{RUN_KEY\}" "\$\{NAME\}"\s+\$\{IfNot\} \$\{Errors\}\s+DeleteRegValue HKCU "\$\{APPROVED_KEY\}" "\$\{NAME\}"/,
  );
});

test('NSIS user-data removal also removes the updater cache electron-builder names', async () => {
  const nsh = await readFile(join(process.cwd(), 'assets', 'build', 'installer.nsh'), 'utf8');
  const manifest = await readPackageJson(join(process.cwd(), 'package.json'));
  const appInfo = new AppInfo({ metadata: { ...manifest, ...manifest.build.extraMetadata }, config: manifest.build });
  assert.equal(appInfo.updaterCacheDirName, 'cats-updater', 'guard against silent rename');

  const macroBody = nsh.match(/!macro customUnInstall([\s\S]*?)!macroend/)?.[1] ?? '';
  const gate = macroBody.match(/\$\{If\} \$RemoveUserDataState == \$\{BST_CHECKED\}([\s\S]*?)\$\{EndIf\}/)?.[1] ?? '';
  assert.ok(gate.includes(`!insertmacro removeDataRoot "$LOCALAPPDATA\\${appInfo.updaterCacheDirName}"`));
  const description = nsh.match(/NSD_CreateLabel[^"\n]*"([^"]+)"/)?.[1] ?? '';
  assert.ok(description.includes(`%LOCALAPPDATA%\\${appInfo.updaterCacheDirName}`));
});

test('NSIS installer.nsh forces per-user install via customInstallMode so admin/all-users is not offered', async () => {
  const nsh = await readFile(
    join(process.cwd(), 'assets', 'build', 'installer.nsh'),
    'utf8',
  );

  assert.match(nsh, /!macro customInstallMode/);
  assert.match(nsh, /StrCpy \$isForceCurrentInstall "1"/);
});
