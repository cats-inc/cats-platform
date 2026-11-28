import { basename } from 'node:path';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

import type { AppConfig } from '../../config.js';
import { platformRequestEntry } from '../../platform/apps/ingressBoundary.js';
import {
  fileExists,
  MOBILE_PLATFORMS,
  type MobileExportFiles,
  readMobileExportFiles,
  type MobilePlatform,
  type MobilePlatformFiles,
} from '../../platform/mobile/exportFiles.js';
import type { RouteContext } from '../../shared/http.js';
import {
  matchRoute,
  sendBinary,
  sendJson,
  sendMethodNotAllowed,
} from '../../shared/http.js';

interface ExpoManifestAsset {
  key: string;
  fileExtension?: string;
  contentType: string;
  url: string;
}

interface ExpoClientManifest {
  name: string;
  slug: string;
  scheme: string;
  version: string;
  orientation: string;
  userInterfaceStyle: string;
  platforms: MobilePlatform[];
  plugins: string[];
  experiments: {
    typedRoutes: boolean;
  };
  sdkVersion: string;
  extra: {
    router: Record<string, never>;
    catsDesktopBaseUrl: string;
  };
  hostUri: string;
}

interface ExpoUpdatesManifest {
  id: string;
  createdAt: string;
  runtimeVersion: string;
  launchAsset: {
    key: string;
    contentType: string;
    url: string;
  };
  assets: ExpoManifestAsset[];
  metadata: Record<string, never>;
  extra: {
    catsDesktopBaseUrl: string;
    eas: {
      projectId?: string;
    };
    expoClient: ExpoClientManifest;
    expoGo: {
      debuggerHost: string;
      developer: {
        tool: string;
        projectRoot: string;
      };
      packagerOpts: {
        dev: boolean;
      };
      mainModuleName: string;
    };
    scopeKey: string;
  };
}

export interface MobileManifestRouteDependencies {
  config: Pick<AppConfig, 'mobilePairingEnabled' | 'mobileBundleRoot'>;
  now?: () => Date;
}

export type MobileManifestRouteContext = RouteContext<MobileManifestRouteDependencies>;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
};
const IMMUTABLE_HEADERS = {
  'Cache-Control': 'public, max-age=31536000, immutable',
};
const EXPO_GO_MANIFEST_PATHS = new Set(['/', '/manifest', '/index.exp']);
const EXPO_GO_RUNTIME_VERSION = 'exposdk:54.0.0';
const EXPO_GO_SDK_VERSION = '54.0.0';
const EXPO_GO_PROJECT_SLUG = 'cats-mobile';
const EXPO_GO_MAIN_MODULE_NAME = 'node_modules/expo-router/entry';
const EXPO_MANIFEST_HEADERS = {
  'Cache-Control': 'private, max-age=0',
  'content-type': 'application/expo+json',
  'expo-protocol-version': '0',
  'expo-sfv-version': '0',
};

function normalizePlatform(value: string | null | undefined): MobilePlatform | null {
  const normalized = value?.trim().toLowerCase();
  return normalized === 'ios' || normalized === 'android' ? normalized : null;
}

function readHeaderValue(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value ?? null;
}

function mobileOrigin(context: MobileManifestRouteContext): string {
  return platformRequestEntry(context.request)?.origin ?? context.url.origin;
}

function buildAbsoluteUrl(context: MobileManifestRouteContext, pathname: string): string {
  return `${mobileOrigin(context)}${pathname}`;
}

function isExpoGoManifestRequest(context: MobileManifestRouteContext): boolean {
  if (!EXPO_GO_MANIFEST_PATHS.has(context.url.pathname)) {
    return false;
  }

  const acceptHeader = readHeaderValue(context.request.headers.accept)?.toLowerCase() ?? '';
  return Boolean(
    normalizePlatform(readHeaderValue(context.request.headers['expo-platform']))
      || normalizePlatform(context.url.searchParams.get('platform'))
      || readHeaderValue(context.request.headers['expo-protocol-version'])
      || acceptHeader.includes('application/expo+json')
      || acceptHeader.includes('multipart/mixed'),
  );
}

function isExpoAssetRequest(context: MobileManifestRouteContext): boolean {
  if (!context.url.pathname.startsWith('/assets/')) {
    return false;
  }
  const hash = context.url.searchParams.get('hash')?.trim();
  if (!hash) {
    return false;
  }
  return Boolean(
    normalizePlatform(context.url.searchParams.get('platform'))
      || normalizePlatform(readHeaderValue(context.request.headers['expo-platform'])),
  );
}

function resolveExpoGoPlatform(context: MobileManifestRouteContext): MobilePlatform {
  return normalizePlatform(readHeaderValue(context.request.headers['expo-platform']))
    ?? normalizePlatform(context.url.searchParams.get('platform'))
    ?? 'ios';
}

function buildBundlePathname(platform: MobilePlatform, fileName: string): string {
  return `/api/mobile/bundle/${platform}/${encodeURIComponent(fileName)}`;
}

function buildAssetPathname(hash: string): string {
  return `/api/mobile/assets/${encodeURIComponent(hash)}`;
}

function createExpoClientManifest(context: MobileManifestRouteContext): ExpoClientManifest {
  return {
    name: 'Cats Mobile',
    slug: EXPO_GO_PROJECT_SLUG,
    scheme: 'cats-mobile',
    version: '0.0.0',
    orientation: 'portrait',
    userInterfaceStyle: 'automatic',
    platforms: ['ios', 'android'],
    plugins: ['expo-router', 'expo-notifications', 'expo-asset'],
    experiments: {
      typedRoutes: true,
    },
    sdkVersion: EXPO_GO_SDK_VERSION,
    extra: {
      router: {},
      catsDesktopBaseUrl: mobileOrigin(context),
    },
    hostUri: new URL(mobileOrigin(context)).host,
  };
}

function buildExpoGoManifest(input: {
  context: MobileManifestRouteContext;
  platform: MobilePlatform;
  platformFiles: MobilePlatformFiles;
  assets: ExpoManifestAsset[];
}): ExpoUpdatesManifest {
  const { context, platform, platformFiles, assets } = input;
  const bundleUrl = buildAbsoluteUrl(
    context,
    buildBundlePathname(platform, platformFiles.bundle.fileName),
  );

  return {
    id: randomUUID(),
    createdAt: (context.dependencies.now?.() ?? new Date()).toISOString(),
    runtimeVersion: EXPO_GO_RUNTIME_VERSION,
    launchAsset: {
      key: platformFiles.bundle.fileName,
      contentType: 'application/javascript',
      url: bundleUrl,
    },
    assets,
    metadata: {},
    extra: {
      catsDesktopBaseUrl: mobileOrigin(context),
      eas: {},
      expoClient: createExpoClientManifest(context),
      expoGo: {
        debuggerHost: new URL(mobileOrigin(context)).host,
        developer: {
          tool: 'expo-cli',
          projectRoot: 'cats-platform/mobile',
        },
        packagerOpts: {
          dev: false,
        },
        mainModuleName: EXPO_GO_MAIN_MODULE_NAME,
      },
      scopeKey: `@anonymous/${EXPO_GO_PROJECT_SLUG}-cats-desktop`,
    },
  };
}

async function collectExpoManifestAssets(
  context: MobileManifestRouteContext,
  platformFiles: MobilePlatformFiles,
): Promise<ExpoManifestAsset[]> {
  // Expo Go loads manifest assets into its local cache keyed by the Metro file hash.
  // This also avoids Expo's development asset fallback, which hardcodes HTTP.
  const available = await Promise.all(platformFiles.assets.map(async (asset) =>
    await fileExists(asset.absolutePath) ? asset : null));
  const assets = new Map<string, ExpoManifestAsset>();
  for (const asset of available) {
    if (!asset) continue;
    assets.set(asset.hash, {
      key: asset.hash,
      ...(asset.ext ? { fileExtension: `.${asset.ext}` } : {}),
      contentType: asset.contentType,
      url: buildAbsoluteUrl(context, buildAssetPathname(asset.hash)),
    });
  }
  return [...assets.values()];
}

async function handleExpoGoManifest(
  context: MobileManifestRouteContext,
  exportFiles: MobileExportFiles,
): Promise<void> {
  const platform = resolveExpoGoPlatform(context);
  const platformFiles = exportFiles.platforms[platform];
  if (!platformFiles || !await fileExists(platformFiles.bundle.absolutePath)) {
    sendJson(
      context.response,
      404,
      {
        error: {
          code: 'mobile_bundle_not_found',
          message: `No Expo Go mobile bundle is available for ${platform}.`,
        },
      },
      NO_STORE_HEADERS,
    );
    return;
  }

  sendJson(
    context.response,
    200,
    buildExpoGoManifest({
      context,
      platform,
      platformFiles,
      assets: await collectExpoManifestAssets(context, platformFiles),
    }),
    EXPO_MANIFEST_HEADERS,
  );
}

async function handleMobileManifest(
  context: MobileManifestRouteContext,
  exportFiles: MobileExportFiles,
): Promise<void> {
  const platform = normalizePlatform(readHeaderValue(context.request.headers['expo-platform']));
  if (!platform) {
    sendJson(
      context.response,
      400,
      {
        error: {
          code: 'unsupported_mobile_platform',
          message: 'expo-platform must be ios or android.',
        },
      },
      NO_STORE_HEADERS,
    );
    return;
  }

  const platformFiles = exportFiles.platforms[platform];
  if (!platformFiles || !await fileExists(platformFiles.bundle.absolutePath)) {
    sendJson(
      context.response,
      404,
      {
        error: {
          code: 'mobile_bundle_not_found',
          message: `No mobile bundle is available for ${platform}.`,
        },
      },
      NO_STORE_HEADERS,
    );
    return;
  }

  const bundlePathname = buildBundlePathname(platform, platformFiles.bundle.fileName);
  const assets = [];
  for (const asset of platformFiles.assets) {
    if (!await fileExists(asset.absolutePath)) {
      continue;
    }
    assets.push({
      hash: asset.hash,
      ext: asset.ext,
      path: asset.relativePath,
      url: buildAbsoluteUrl(context, buildAssetPathname(asset.hash)),
      contentType: asset.contentType,
    });
  }

  sendJson(
    context.response,
    200,
    {
      schema: 'cats.mobilePairing.diagnostic.v1',
      generatedAt: (context.dependencies.now?.() ?? new Date()).toISOString(),
      platform,
      requestHeaders: {
        expoPlatform: readHeaderValue(context.request.headers['expo-platform']),
        expoRuntimeVersion: readHeaderValue(context.request.headers['expo-runtime-version']),
        expoProtocolVersion: readHeaderValue(context.request.headers['expo-protocol-version']),
      },
      metadata: {
        version: exportFiles.metadata.version ?? null,
        bundler: exportFiles.metadata.bundler ?? null,
      },
      bundle: {
        fileName: platformFiles.bundle.fileName,
        path: platformFiles.bundle.relativePath,
        url: buildAbsoluteUrl(context, bundlePathname),
        contentType: platformFiles.bundle.contentType,
      },
      assets,
      phase1: {
        expoGoManifestSchema: 'unresolved',
        expoGoPairingUrlForm: 'unresolved',
      },
    },
    NO_STORE_HEADERS,
  );
}

async function handleMobileBundle(
  context: MobileManifestRouteContext,
  exportFiles: MobileExportFiles,
  platform: string | undefined,
  fileName: string | undefined,
): Promise<void> {
  const normalizedPlatform = normalizePlatform(platform);
  if (!normalizedPlatform || !fileName || fileName !== basename(fileName)) {
    sendJson(context.response, 404, {
      error: { code: 'mobile_bundle_not_found', message: 'Mobile bundle not found.' },
    });
    return;
  }

  const platformFiles = exportFiles.platforms[normalizedPlatform];
  if (!platformFiles || platformFiles.bundle.fileName !== fileName) {
    sendJson(context.response, 404, {
      error: { code: 'mobile_bundle_not_found', message: 'Mobile bundle not found.' },
    });
    return;
  }

  if (!await fileExists(platformFiles.bundle.absolutePath)) {
    sendJson(context.response, 404, {
      error: { code: 'mobile_bundle_not_found', message: 'Mobile bundle not found.' },
    });
    return;
  }

  sendBinary(
    context.response,
    200,
    await readFile(platformFiles.bundle.absolutePath),
    platformFiles.bundle.contentType,
    IMMUTABLE_HEADERS,
  );
}

async function handleMobileAsset(
  context: MobileManifestRouteContext,
  exportFiles: MobileExportFiles,
  hash: string | undefined,
): Promise<void> {
  if (!hash || hash !== basename(hash)) {
    sendJson(context.response, 404, {
      error: { code: 'mobile_asset_not_found', message: 'Mobile asset not found.' },
    });
    return;
  }

  const asset = Array.from(MOBILE_PLATFORMS)
    .flatMap((platform) => exportFiles.platforms[platform]?.assets ?? [])
    .find((candidate) => candidate.hash === hash);

  if (!asset || !await fileExists(asset.absolutePath)) {
    sendJson(context.response, 404, {
      error: { code: 'mobile_asset_not_found', message: 'Mobile asset not found.' },
    });
    return;
  }

  sendBinary(
    context.response,
    200,
    await readFile(asset.absolutePath),
    asset.contentType,
    IMMUTABLE_HEADERS,
  );
}

async function handleExpoAsset(
  context: MobileManifestRouteContext,
  exportFiles: MobileExportFiles,
): Promise<void> {
  const hash = context.url.searchParams.get('hash')?.trim();
  const platform = normalizePlatform(context.url.searchParams.get('platform'))
    ?? normalizePlatform(readHeaderValue(context.request.headers['expo-platform']));
  if (!hash) {
    sendJson(context.response, 404, {
      error: { code: 'mobile_asset_not_found', message: 'Mobile asset not found.' },
    });
    return;
  }

  const candidateAssets = platform
    ? exportFiles.platforms[platform]?.assets ?? []
    : Array.from(MOBILE_PLATFORMS).flatMap((candidate) => (
      exportFiles.platforms[candidate]?.assets ?? []
    ));
  const asset = candidateAssets.find((candidate) => candidate.hash === hash);

  if (!asset || !await fileExists(asset.absolutePath)) {
    sendJson(context.response, 404, {
      error: { code: 'mobile_asset_not_found', message: 'Mobile asset not found.' },
    });
    return;
  }

  sendBinary(
    context.response,
    200,
    await readFile(asset.absolutePath),
    asset.contentType,
    IMMUTABLE_HEADERS,
  );
}

export async function routeMobileManifestApi(
  context: MobileManifestRouteContext,
): Promise<boolean> {
  const isApiRoute = context.url.pathname.startsWith('/api/mobile/');
  const isExpoGoRoute = isExpoGoManifestRequest(context);
  const isExpoAssetRoute = isExpoAssetRequest(context);
  if (!isApiRoute && !isExpoGoRoute && !isExpoAssetRoute) {
    return false;
  }

  if (!context.dependencies.config.mobilePairingEnabled) {
    sendJson(context.response, 404, {
      error: {
        code: 'mobile_pairing_disabled',
        message: 'Mobile pairing is disabled.',
      },
    });
    return true;
  }

  if (context.method !== 'GET') {
    sendMethodNotAllowed(context.response, ['GET']);
    return true;
  }

  const exportFiles = await readMobileExportFiles(context.dependencies.config.mobileBundleRoot);
  if (!exportFiles) {
    sendJson(context.response, 404, {
      error: {
        code: 'mobile_bundle_not_found',
        message: 'Mobile bundle metadata is unavailable.',
      },
    });
    return true;
  }

  if (isExpoGoRoute) {
    await handleExpoGoManifest(context, exportFiles);
    return true;
  }

  if (isExpoAssetRoute) {
    await handleExpoAsset(context, exportFiles);
    return true;
  }

  if (context.url.pathname === '/api/mobile/manifest') {
    await handleMobileManifest(context, exportFiles);
    return true;
  }

  const bundleMatch = matchRoute(
    context.url.pathname,
    /^\/api\/mobile\/bundle\/([^/]+)\/([^/]+)$/u,
  );
  if (bundleMatch) {
    await handleMobileBundle(context, exportFiles, bundleMatch[0], bundleMatch[1]);
    return true;
  }

  const assetMatch = matchRoute(context.url.pathname, /^\/api\/mobile\/assets\/([^/]+)$/u);
  if (assetMatch) {
    await handleMobileAsset(context, exportFiles, assetMatch[0]);
    return true;
  }

  sendJson(context.response, 404, {
    error: {
      code: 'mobile_route_not_found',
      message: 'Mobile pairing route not found.',
    },
  });
  return true;
}
