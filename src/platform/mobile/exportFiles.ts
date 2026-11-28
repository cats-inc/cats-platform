import { stat, readFile } from 'node:fs/promises';
import { basename, extname, resolve, sep } from 'node:path';

export type MobilePlatform = 'ios' | 'android';

interface MobileAssetMetadata {
  path?: unknown;
  ext?: unknown;
}

interface MobilePlatformMetadata {
  bundle?: unknown;
  assets?: unknown;
}

interface MobileExportMetadata {
  version?: unknown;
  bundler?: unknown;
  fileMetadata?: unknown;
}

interface MobileBundleFile {
  relativePath: string;
  absolutePath: string;
  fileName: string;
  contentType: string;
}

interface MobileAssetFile {
  relativePath: string;
  absolutePath: string;
  hash: string;
  ext: string | null;
  contentType: string;
}

export interface MobilePlatformFiles {
  bundle: MobileBundleFile;
  assets: MobileAssetFile[];
}

export interface MobileExportFiles {
  metadata: MobileExportMetadata;
  platforms: Record<MobilePlatform, MobilePlatformFiles | null>;
}

export const MOBILE_PLATFORMS = ['ios', 'android'] as const;

function normalizeRelativeMobilePath(rawPath: string): string | null {
  const normalized = rawPath.replace(/\\/gu, '/').replace(/^\/+/u, '');
  if (!normalized || normalized.includes('\0')) {
    return null;
  }
  const parts = normalized.split('/').filter((part) => part.length > 0);
  if (parts.some((part) => part === '.' || part === '..')) {
    return null;
  }
  return parts.join('/');
}

function resolveMobileFile(root: string, rawPath: string): {
  absolutePath: string;
  relativePath: string;
} | null {
  const relativePath = normalizeRelativeMobilePath(rawPath);
  if (!relativePath) {
    return null;
  }

  const normalizedRoot = resolve(root);
  const absolutePath = resolve(normalizedRoot, ...relativePath.split('/'));
  if (absolutePath !== normalizedRoot && !absolutePath.startsWith(`${normalizedRoot}${sep}`)) {
    return null;
  }

  return { absolutePath, relativePath };
}

function guessContentType(fileName: string, assetExt?: string | null): string {
  const extension = (assetExt ? `.${assetExt}` : extname(fileName)).toLowerCase();
  switch (extension) {
    case '.js':
      return 'application/javascript; charset=utf-8';
    case '.json':
      return 'application/json; charset=utf-8';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.svg':
      return 'image/svg+xml';
    case '.webp':
      return 'image/webp';
    case '.ttf':
      return 'font/ttf';
    case '.hbc':
      return 'application/javascript';
    default:
      return 'application/octet-stream';
  }
}

export async function readMobileExportFiles(root: string): Promise<MobileExportFiles | null> {
  const metadataPath = resolve(root, 'metadata.json');
  let metadata: MobileExportMetadata;
  try {
    metadata = JSON.parse(await readFile(metadataPath, 'utf8')) as MobileExportMetadata;
  } catch {
    return null;
  }

  if (!metadata || typeof metadata !== 'object') {
    return null;
  }

  const fileMetadata = typeof metadata.fileMetadata === 'object' && metadata.fileMetadata !== null
    ? metadata.fileMetadata as Partial<Record<MobilePlatform, MobilePlatformMetadata>>
    : {};

  const platforms: Record<MobilePlatform, MobilePlatformFiles | null> = {
    ios: null,
    android: null,
  };

  for (const platform of MOBILE_PLATFORMS) {
    const platformMetadata = fileMetadata[platform];
    if (!platformMetadata || typeof platformMetadata.bundle !== 'string') {
      continue;
    }

    const bundleFile = resolveMobileFile(root, platformMetadata.bundle);
    if (!bundleFile) {
      continue;
    }

    const assets = Array.isArray(platformMetadata.assets)
      ? platformMetadata.assets
        .map((asset): MobileAssetFile | null => {
          const candidate = asset as MobileAssetMetadata;
          if (typeof candidate?.path !== 'string') {
            return null;
          }
          const assetFile = resolveMobileFile(root, candidate.path);
          if (!assetFile) {
            return null;
          }
          const hash = basename(assetFile.relativePath);
          const ext = typeof candidate.ext === 'string' && candidate.ext.trim()
            ? candidate.ext.trim().replace(/^\./u, '')
            : null;
          return {
            ...assetFile,
            hash,
            ext,
            contentType: guessContentType(assetFile.relativePath, ext),
          };
        })
        .filter((asset): asset is MobileAssetFile => asset !== null)
      : [];

    platforms[platform] = {
      bundle: {
        ...bundleFile,
        fileName: basename(bundleFile.relativePath),
        contentType: guessContentType(bundleFile.relativePath),
      },
      assets,
    };
  }

  return { metadata, platforms };
}

export async function fileExists(path: string): Promise<boolean> {
  try {
    const stats = await stat(path);
    return stats.isFile();
  } catch {
    return false;
  }
}

export async function hasMobilePairingBundles(root: string): Promise<boolean> {
  const files = await readMobileExportFiles(root);
  const { ios, android } = files?.platforms ?? {};
  if (!ios || !android) return false;
  const [hasIos, hasAndroid] = await Promise.all([
    fileExists(ios.bundle.absolutePath),
    fileExists(android.bundle.absolutePath),
  ]);
  return hasIos && hasAndroid;
}
