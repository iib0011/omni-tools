import { describe, expect, it } from 'vitest';
import { encodeString } from './service';

describe('encode all characters', () => {
  it('encodes UTF-8 bytes and preserves leading zeroes', () => {
    expect(encodeString('A中\n', { nonSpecialChar: true })).toBe(
      '%41%E4%B8%AD%0A'
    );
  });
  it('round-trips a Traditional Chinese string with a supplementary character', () => {
    const text = '你好，世界！🌏';
    expect(
      decodeURIComponent(encodeString(text, { nonSpecialChar: true }))
    ).toBe(text);
  });
});
