#!/usr/bin/env node
// Usage: node scripts/stage-mobile-notices.mjs after Expo export --source-maps.
// Metro maps identify bundled dependencies and are removed before desktop packaging.
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mobileRoot = join(projectRoot, 'mobile');
const buildRoot = join(projectRoot, 'build', 'mobile');
const noticeName = /^(?:licen[cs]e|copying|notice)(?:[.-].*)?$/i;
const fallbackLicenses = new Map([
  ['expo/expo', join(mobileRoot, 'licenses/expo.txt')],
  ['react/react-native', join(mobileRoot, 'node_modules/react-native/LICENSE')],
  ['react-navigation/standard-navigation', join(mobileRoot, 'licenses/standard-navigation.txt')],
]);

function sourceMapPaths(map) {
  if (Array.isArray(map.sources)) return map.sources;
  return map.sections?.flatMap(({ map: section }) => sourceMapPaths(section)) ?? [];
}

function dependencyDirectory(source) {
  const parts = source.replaceAll('\\', '/').split('/');
  const first = parts.indexOf('node_modules');
  const last = parts.lastIndexOf('node_modules');
  if (first === -1 || !parts[last + 1]) return null;
  return parts.slice(first, last + (parts[last + 1].startsWith('@') ? 3 : 2)).join('/');
}

async function dependencyNotices(root, directory) {
  const fullPath = join(root, directory);
  let manifest;
  try {
    manifest = JSON.parse(await readFile(join(fullPath, 'package.json'), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  const files = (await readdir(fullPath, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && noticeName.test(entry.name))
    .map((entry) => join(fullPath, entry.name))
    .sort();
  if (!files.length && manifest.license === 'MIT') {
    const url = typeof manifest.repository === 'string' ? manifest.repository : manifest.repository?.url;
    const repository = /github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/u.exec(url ?? '')?.[1];
    const fallback = fallbackLicenses.get(repository);
    if (fallback) files.push(fallback);
  }
  if (!files.length) throw new Error(`Missing license text for mobile dependency ${manifest.name}@${manifest.version}`);
  return {
    label: `${manifest.name}@${manifest.version}`,
    text: (await Promise.all(files.map((file) => readFile(file, 'utf8')))).join('\n'),
  };
}

async function main() {
  if (process.argv.includes('--help')) {
    console.log('Usage: node scripts/stage-mobile-notices.mjs after Expo export --source-maps');
    return;
  }
  const metadata = JSON.parse(await readFile(join(buildRoot, 'metadata.json'), 'utf8'));
  const maps = ['ios', 'android'].map((platform) =>
    join(buildRoot, `${metadata.fileMetadata[platform].bundle.replaceAll('\\', '/')}.map`));
  const directories = new Set();
  for (const map of maps) {
    const contents = JSON.parse(await readFile(map, 'utf8'));
    for (const source of sourceMapPaths(contents)) {
      const directory = dependencyDirectory(source);
      if (directory) directories.add(directory);
    }
  }
  const notices = new Set();
  for (const directory of [...directories].sort()) {
    const packages = (await Promise.all([mobileRoot, projectRoot].map((root) =>
      dependencyNotices(root, directory)))).filter(Boolean);
    if (!packages.length) throw new Error(`Cannot identify mobile bundle dependency: ${directory}`);
    for (const { label, text } of packages) notices.add(`${label}\n${text.trimEnd()}`);
  }
  const embeddedNotices = [
    ['react-native-vector-icons (vendored by @expo/vector-icons)',
      'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/LICENSE'],
    ['react-helmet-async (vendored by expo-router)', 'node_modules/expo-router/vendor/react-helmet-async/LICENSE'],
    ['Material Design Icons (MaterialCommunityIcons.ttf)', 'licenses/material-design-icons.txt'],
    ['Apache License 2.0 for Material Design Icons', 'licenses/apache-2.0.txt'],
  ];
  for (const [label, file] of embeddedNotices) {
    notices.add(`${label}\n${(await readFile(join(mobileRoot, file), 'utf8')).trimEnd()}`);
  }
  if (!directories.size) throw new Error('Expo source maps did not identify any bundled dependencies');
  await writeFile(join(buildRoot, 'THIRD-PARTY-NOTICES.txt'),
    `Third-party notices for the Cats Mobile bundles\n\n${[...notices].join('\n\n')}\n`, 'utf8');
  await Promise.all(maps.map((map) => rm(map)));
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
