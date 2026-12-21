import { describe, expect, it } from 'vitest';
import { numberToWords } from './service';

describe('numberToWords', () => {
  it('converts zero', () => {
    expect(numberToWords('0', { uppercase: false, useAnd: true })).toBe('Zero');
  });

  it('converts single-digit numbers', () => {
    expect(numberToWords('7', { uppercase: false, useAnd: true })).toBe(
      'Seven'
    );
  });

  it('converts teens', () => {
    expect(numberToWords('15', { uppercase: false, useAnd: true })).toBe(
      'Fifteen'
    );
  });

  it('converts tens', () => {
    expect(numberToWords('42', { uppercase: false, useAnd: true })).toBe(
      'Forty Two'
    );
  });

  it('converts exact tens', () => {
    expect(numberToWords('40', { uppercase: false, useAnd: true })).toBe(
      'Forty'
    );
  });

  it('converts hundreds with "and"', () => {
    expect(numberToWords('123', { uppercase: false, useAnd: true })).toBe(
      'One Hundred And Twenty Three'
    );
  });

  it('omits "and" when option is disabled', () => {
    expect(numberToWords('123', { uppercase: false, useAnd: false })).toBe(
      'One Hundred Twenty Three'
    );
  });

  it('converts large numbers', () => {
    expect(numberToWords('1234567', { uppercase: false, useAnd: true })).toBe(
      'One Million Two Hundred And Thirty Four Thousand Five Hundred And Sixty Seven'
    );
  });

  it('handles zero groups within large numbers', () => {
    expect(numberToWords('1000001', { uppercase: false, useAnd: true })).toBe(
      'One Million And One'
    );
  });

  it('converts decimal numbers', () => {
    expect(numberToWords('3.14', { uppercase: false, useAnd: true })).toBe(
      'Three Point Fourteen'
    );
  });

  it('trims trailing zeros in the fraction', () => {
    expect(numberToWords('2.50', { uppercase: false, useAnd: true })).toBe(
      'Two Point Five'
    );
  });

  it('converts negative numbers', () => {
    expect(numberToWords('-7', { uppercase: false, useAnd: true })).toBe(
      'Minus Seven'
    );
  });

  it('uppercases the output when enabled', () => {
    expect(numberToWords('123', { uppercase: true, useAnd: true })).toBe(
      'ONE HUNDRED AND TWENTY THREE'
    );
  });

  it('processes multiple lines independently', () => {
    const input = '1\n2\n3';
    expect(numberToWords(input, { uppercase: false, useAnd: true })).toBe(
      'One\nTwo\nThree'
    );
  });

  it('preserves empty lines', () => {
    const input = '5\n\n10';
    expect(numberToWords(input, { uppercase: false, useAnd: true })).toBe(
      'Five\n\nTen'
    );
  });

  it('returns empty string for empty input', () => {
    expect(numberToWords('', { uppercase: false, useAnd: true })).toBe('');
  });

  it('returns empty string for non-numeric input', () => {
    expect(numberToWords('hello', { uppercase: false, useAnd: true })).toBe('');
  });

  it('supports a leading decimal point', () => {
    expect(numberToWords('.25', { uppercase: false, useAnd: true })).toBe(
      'Zero Point Twenty Five'
    );
  });

  it('supports a trailing decimal point', () => {
    expect(numberToWords('5.', { uppercase: false, useAnd: true })).toBe(
      'Five'
    );
  });

  it('rejects a lone dot', () => {
    expect(numberToWords('.', { uppercase: false, useAnd: true })).toBe('');
  });

  it('uses Traditional Chinese for zh-TW', () => {
    const previous = localStorage.getItem('lang');
    try {
      localStorage.setItem('lang', 'zh-TW');
      const options = { uppercase: false, useAnd: true };
      expect(numberToWords('-7\n100\n0\n3.14\n1234567', options)).toBe(
        '負七\n一百\n零\n三點一四\n一百二十三萬四千五百六十七'
      );
      expect(
        numberToWords('10\n110\n10010\n100000001\n.05\n-0.20', options)
      ).toBe('十\n一百一十\n一萬零一十\n一億零一\n零點零五\n負零點二零');
      expect(numberToWords('15\n\n5.\n.\nabc', options)).toBe('十五\n\n五\n\n');
    } finally {
      if (previous === null) localStorage.removeItem('lang');
      else localStorage.setItem('lang', previous);
    }
  });
});
