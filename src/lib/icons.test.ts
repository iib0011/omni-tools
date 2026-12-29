import { describe, expect, it } from 'vitest';
import { getIcon } from '@iconify/react';
import { findIconCandidates } from '../../scripts/sync-icons.mjs';
import { iconBundle } from './icons';

describe('bundled icons', () => {
  it('covers every icon name used in src', async () => {
    const known = new Set(iconBundle.nonIcons);
    for (const { prefix, icons, aliases = {} } of iconBundle.collections) {
      for (const name of [...Object.keys(icons), ...Object.keys(aliases)]) {
        known.add(`${prefix}:${name}`);
      }
    }

    const missing = (await findIconCandidates()).filter(
      (name: string) => !known.has(name)
    );

    expect(missing, 'Run `npm run icons:sync` to bundle them').toEqual([]);
  });

  it('registers the icons so they render without the Iconify API', () => {
    for (const { prefix, icons } of iconBundle.collections) {
      for (const name of Object.keys(icons)) {
        expect(getIcon(`${prefix}:${name}`), `${prefix}:${name}`).toBeTruthy();
      }
    }
  });
});
