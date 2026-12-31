import { describe, expect, it } from 'vitest';
import { convertTsvToJson } from './service';
import { InitialValuesType } from './types';

const defaults: InitialValuesType = {
  delimiter: '\t',
  quoteChar: '"',
  comment: '#',
  useHeaders: true,
  skipEmptyLines: true,
  dynamicTypes: true,
  indentationType: 'space',
  spacesCount: 2
};

const parse = (tsv: string, options: Partial<InitialValuesType> = {}) =>
  JSON.parse(convertTsvToJson(tsv, { ...defaults, ...options }));

describe('convertTsvToJson', () => {
  it('converts a basic TSV with dynamic types', () => {
    expect(parse('name\tage\tok\nAlice\t30\ttrue')).toEqual([
      { name: 'Alice', age: 30, ok: true }
    ]);
  });

  describe('short / jagged rows', () => {
    it('does not throw and fills missing columns with an empty string', () => {
      expect(parse('name\tage\tcity\nAlice\t30')).toEqual([
        { name: 'Alice', age: 30, city: '' }
      ]);
    });

    it('fills missing columns when dynamicTypes is off', () => {
      expect(
        parse('name\tage\tcity\nAlice\t30', { dynamicTypes: false })
      ).toEqual([{ name: 'Alice', age: '30', city: '' }]);
    });
  });

  describe('empty cells', () => {
    it('keeps an empty cell as an empty string instead of 0', () => {
      expect(parse('name\tage\nAlice\t')).toEqual([{ name: 'Alice', age: '' }]);
    });

    it('still converts a real zero to 0', () => {
      expect(parse('name\tage\nAlice\t0')).toEqual([{ name: 'Alice', age: 0 }]);
    });
  });

  describe('delimiters that are regex metacharacters', () => {
    it.each(['^', ']', '\\', '-', '|', '.', '*', '+', '?'])(
      'does not drop rows with delimiter %s',
      (delimiter) => {
        expect(parse(`a${delimiter}b\n1${delimiter}2`, { delimiter })).toEqual([
          { a: 1, b: 2 }
        ]);
      }
    );
  });
});
