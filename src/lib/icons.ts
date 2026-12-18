import { addCollection, type IconifyJSON } from '@iconify/react';
import iconBundleJson from '../assets/iconify-bundle.json';

/** Shape written by scripts/sync-icons.mjs (`npm run icons:sync`). */
export interface IconBundle {
  collections: IconifyJSON[];
  /** String literals in src/ that look like icon names but are not icons. */
  nonIcons: string[];
}

// TypeScript infers a literal type for JSON that is not comparable to
// IconifyJSON, so the generated file's shape is declared here instead.
export const iconBundle = iconBundleJson as unknown as IconBundle;

// Registered before the first render, so the <Icon> component finds every
// icon locally instead of fetching it from the Iconify API.
for (const collection of iconBundle.collections) {
  addCollection(collection);
}
