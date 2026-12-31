import { describe, expect, it } from 'vitest';
import { convertCsvToJson } from './service';

const parse = (csv: string, options = {}) =>
  JSON.parse(convertCsvToJson(csv, options));

describe('convertCsvToJson', () => {
  it('converts a basic CSV with dynamic types', () => {
    expect(parse('name,age,ok\nAlice,30,true')).toEqual([
      { name: 'Alice', age: 30, ok: true }
    ]);
  });

  describe('short / jagged rows', () => {
    it('does not throw and fills missing columns with an empty string', () => {
      expect(parse('name,age,city\nAlice,30')).toEqual([
        { name: 'Alice', age: 30, city: '' }
      ]);
    });

    it('fills missing columns when dynamicTypes is off', () => {
      expect(parse('name,age,city\nAlice,30', { dynamicTypes: false })).toEqual(
        [{ name: 'Alice', age: '30', city: '' }]
      );
    });
  });

  describe('empty cells', () => {
    it('keeps an empty cell as an empty string instead of 0', () => {
      expect(parse('name,age\nAlice,')).toEqual([{ name: 'Alice', age: '' }]);
    });

    it('treats a whitespace-only cell as empty', () => {
      expect(parse('name,age\nAlice,   ')).toEqual([
        { name: 'Alice', age: '' }
      ]);
    });

    it('still converts a real zero to 0', () => {
      expect(parse('name,age\nAlice,0')).toEqual([{ name: 'Alice', age: 0 }]);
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

    it('still skips lines made only of delimiters and spaces', () => {
      expect(parse('a^b\n^^\n1^2', { delimiter: '^' })).toEqual([
        { a: 1, b: 2 }
      ]);
    });
  });
});
