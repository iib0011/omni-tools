import { expect, describe, it } from 'vitest';
import { encodeString } from './service';
import { decodeString } from '../url-decode/service';

describe('encodeString', () => {
  it('should encode special characters with encodeURIComponent by default', () => {
    expect(
      encodeString('https://omnitools.app/', { nonSpecialChar: false })
    ).toBe('https%3A%2F%2Fomnitools.app%2F');
  });

  it('should percent-encode every ASCII octet when encoding all characters', () => {
    expect(
      encodeString("I can't believe it's not butter!", { nonSpecialChar: true })
    ).toBe(
      '%49%20%63%61%6E%27%74%20%62%65%6C%69%65%76%65%20%69%74%27%73%20%6E%6F%74%20%62%75%74%74%65%72%21'
    );
  });

  it('should percent-encode non-ASCII characters as UTF-8 octets', () => {
    expect(encodeString('café', { nonSpecialChar: true })).toBe(
      '%63%61%66%C3%A9'
    );
    expect(encodeString('你好', { nonSpecialChar: true })).toBe(
      '%E4%BD%A0%E5%A5%BD'
    );
    expect(encodeString('🙂', { nonSpecialChar: true })).toBe('%F0%9F%99%82');
  });

  it('should round-trip with url-decode for non-ASCII input', () => {
    for (const input of ['café', '你好', '🙂', 'naïve']) {
      const encoded = encodeString(input, { nonSpecialChar: true });
      expect(decodeString(encoded)).toBe(input);
    }
  });

  it('should return an empty string for empty input', () => {
    expect(encodeString('', { nonSpecialChar: true })).toBe('');
    expect(encodeString('', { nonSpecialChar: false })).toBe('');
  });
});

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
