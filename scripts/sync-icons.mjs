/**
 * Bundles the Iconify icons used in src/ into src/assets/iconify-bundle.json,
 * so pages render icons without calling the Iconify API at runtime.
 *
 * Run `npm run icons:sync` after adding or changing an icon name; the
 * iconify-bundle test fails until you do.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import prettier from 'prettier';

const SRC_DIR = path.resolve(fileURLToPath(import.meta.url), '../../src');
const BUNDLE_PATH = path.join(SRC_DIR, 'assets/iconify-bundle.json');
const ICONIFY_API = 'https://api.iconify.design';

// A whole string literal shaped like an icon name, such as 'mdi:bookmark'.
const ICON_LITERAL =
  /(['"`])([a-z][a-z0-9]*(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*)\1/g;

/**
 * Every string literal in src/ that looks like an icon name. Some are not
 * icons (an XML attribute such as "dtb:uid"); the sync records those in the
 * bundle's `nonIcons` list.
 */
export async function findIconCandidates() {
  const entries = await readdir(SRC_DIR, {
    recursive: true,
    withFileTypes: true
  });
  const names = new Set();
  for (const entry of entries) {
    if (!entry.isFile() || !/\.tsx?$/.test(entry.name)) continue;
    if (/\.(test|spec)\./.test(entry.name)) continue;
    const file = path.join(entry.parentPath ?? entry.path, entry.name);
    const source = await readFile(file, 'utf8');
    for (const [, , name] of source.matchAll(ICON_LITERAL)) names.add(name);
  }
  return [...names].sort();
}

/** The requested icons of one set, or null if no such set exists. */
async function fetchIcons(prefix, names) {
  const url = `${ICONIFY_API}/${prefix}.json?icons=${names.join(',')}`;
  const response = await fetch(url);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${url} responded ${response.status}`);
  const data = await response.json();
  return typeof data === 'object' ? data : null;
}

async function syncIcons() {
  const byPrefix = new Map();
  for (const candidate of await findIconCandidates()) {
    const [prefix, name] = candidate.split(':');
    byPrefix.set(prefix, [...(byPrefix.get(prefix) ?? []), name]);
  }

  const collections = [];
  const nonIcons = [];
  for (const [prefix, names] of byPrefix) {
    const iconSet = await fetchIcons(prefix, names);
    if (!iconSet) {
      nonIcons.push(...names.map((name) => `${prefix}:${name}`));
      continue;
    }
    // lastModified is dropped so re-running the sync only changes real icons.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { not_found: notFound = [], lastModified, ...collection } = iconSet;
    nonIcons.push(...notFound.map((name) => `${prefix}:${name}`));
    if (Object.keys(collection.icons ?? {}).length) {
      collections.push(collection);
    }
  }

  // Formatted like lint-staged would, so committing it causes no extra diff.
  const json = JSON.stringify({ collections, nonIcons });
  const options = await prettier.resolveConfig(BUNDLE_PATH);
  await writeFile(
    BUNDLE_PATH,
    await prettier.format(json, { ...options, filepath: BUNDLE_PATH })
  );
  const iconCount = collections.reduce(
    (count, { icons = {}, aliases = {} }) =>
      count + Object.keys(icons).length + Object.keys(aliases).length,
    0
  );
  console.log(`Bundled ${iconCount} icons from ${collections.length} sets.`);
  if (nonIcons.length) {
    console.log(`Not icons (check for typos): ${nonIcons.join(', ')}`);
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  syncIcons().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
