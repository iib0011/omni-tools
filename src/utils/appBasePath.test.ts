import { afterEach, describe, expect, it } from 'vitest';
import { getRouterBasename } from './appBasePath';

function setBaseHref(href: string) {
  const base = document.createElement('base');
  base.href = href;
  document.head.append(base);
}

// Browsers resolve <base href> to an absolute URL; happy-dom does not, so the
// tests use the resolved form directly.
describe('getRouterBasename', () => {
  afterEach(() => {
    document.head.querySelectorAll('base').forEach((base) => base.remove());
  });

  it('is empty for a root deployment', () => {
    setBaseHref('http://localhost/');
    expect(getRouterBasename()).toBe('');
  });

  it('is the subfolder without its trailing slash', () => {
    setBaseHref('http://localhost/tools/');
    expect(getRouterBasename()).toBe('/tools');
  });
});
