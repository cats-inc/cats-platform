#!/usr/bin/env node

import { readFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptPath = fileURLToPath(import.meta.url);
const mobileBuildRoot = resolve(dirname(scriptPath), '..', 'build', 'mobile');

async function verifyExportFile(root, file) {
  if (typeof file !== 'string' || file.split('/').some((part) => !part || part === '.' || part === '..')
      || /[:\0]/u.test(file)) {
    throw new Error(`Invalid Expo export path: ${file}`);
  }
  const stats = await stat(resolve(root, file));
  if (!stats.isFile() || stats.size === 0) {
    throw new Error(`Expo export path is not a nonempty file: ${file}`);
  }
}

export async function verifyMobileBuild(root = mobileBuildRoot) {
  const metadata = JSON.parse(await readFile(resolve(root, 'metadata.json'), 'utf8'));
  const files = new Set();
  await verifyExportFile(root, 'THIRD-PARTY-NOTICES.txt');
  for (const platform of ['ios', 'android']) {
    const output = metadata?.fileMetadata?.[platform];
    const bundle = typeof output?.bundle === 'string' ? output.bundle.replaceAll('\\', '/') : '';
    if (!bundle.startsWith(`_expo/static/js/${platform}/`)
        || !/\.(js|hbc)$/u.test(bundle)
        || !Array.isArray(output.assets)) {
      throw new Error(`Missing or invalid Expo export metadata for ${platform}: ${root}`);
    }
    files.add(bundle);
    for (const asset of output.assets) {
      files.add(typeof asset?.path === 'string' ? asset.path.replaceAll('\\', '/') : null);
    }
  }
  await Promise.all([...files].map((file) => verifyExportFile(root, file)));
  return files.size;
}

if (resolve(process.argv[1] ?? '') === scriptPath) {
  if (process.argv.includes('--help')) {
    console.log('Usage: node scripts/check-mobile-build.mjs (verifies the iOS and Android files in build/mobile)');
  } else {
    verifyMobileBuild().then((count) => console.log(`Mobile build output verified (${count} bundle and asset files).`))
      .catch((error) => { console.error(error); process.exitCode = 1; });
  }
}
