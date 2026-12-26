import { describe, it, expect } from 'vitest';
import { convertJsonToCsv } from './service';

const defaultOptions: Parameters<typeof convertJsonToCsv>[1] = {
  delimiter: ',',
  includeHeaders: true,
  quoteStrings: 'auto'
};

describe('convertJsonToCsv', () => {
  describe('keys shared with Object.prototype', () => {
    it('preserves a literal __proto__ column', () => {
      expect(
        convertJsonToCsv('{"__proto__":"contact"}', defaultOptions).result
      ).toBe('__proto__\r\ncontact');
    });

    it('leaves missing prototype-named columns empty in sparse rows', () => {
      const input =
        '[{"toString":"first","constructor":"second"},{"name":"Alice"}]';
      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        'toString,constructor,name\r\nfirst,second,\r\n,,Alice'
      );
    });
  });

  describe('basic conversion', () => {
    it('converts a flat array of objects', () => {
      const input = JSON.stringify([
        { name: 'Alice', age: 30 },
        { name: 'Bob', age: 25 }
      ]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `name,age\r\nAlice,30\r\nBob,25`
      );
    });

    it('converts a single object', () => {
      const input = JSON.stringify({ name: 'Alice', age: 30 });

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `name,age\r\nAlice,30`
      );
    });

    it('excludes header row when includeHeaders is false', () => {
      const input = JSON.stringify([{ name: 'Alice', age: 30 }]);

      expect(
        convertJsonToCsv(input, { ...defaultOptions, includeHeaders: false })
          .result
      ).toBe(`Alice,30`);
    });
  });

  describe('flattening', () => {
    it('flattens nested objects using dot notation', () => {
      const input = JSON.stringify([
        { name: 'Alice', address: { city: 'Paris', zip: '75000' } }
      ]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `name,address.city,address.zip\r\nAlice,Paris,75000`
      );
    });

    it('flattens arrays using index notation', () => {
      const input = JSON.stringify([
        { name: 'Alice', tags: ['admin', 'user'] }
      ]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `name,tags[0],tags[1]\r\nAlice,admin,user`
      );
    });

    it('flattens deeply nested structures', () => {
      const input = JSON.stringify([
        { user: { address: { geo: { lat: 48.8566, lng: 2.3522 } } } }
      ]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `user.address.geo.lat,user.address.geo.lng\r\n48.8566,2.3522`
      );
    });
  });

  describe('sparse rows', () => {
    it('fills missing keys with empty values', () => {
      const input = JSON.stringify([
        { name: 'Alice', age: 30 },
        { name: 'Bob', city: 'Paris' }
      ]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `name,age,city\r\nAlice,30,\r\nBob,,Paris`
      );
    });

    it('filters out empty objects', () => {
      const input = JSON.stringify([{}, { name: 'Alice' }]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `name\r\nAlice`
      );
    });
  });

  describe('quoting', () => {
    it('quotes cells containing the delimiter', () => {
      const input = JSON.stringify([{ name: 'Smith, John' }]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `name\r\n"Smith, John"`
      );
    });

    it('escapes double-quotes by doubling them', () => {
      const input = JSON.stringify([{ name: 'He said "hello"' }]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `name\r\n"He said ""hello"""`
      );
    });

    it('quotes all cells when quoteStrings is always', () => {
      const input = JSON.stringify([{ name: 'Alice', age: 30 }]);

      expect(
        convertJsonToCsv(input, { ...defaultOptions, quoteStrings: 'always' })
          .result
      ).toBe(`"name","age"\r\n"Alice","30"`);
    });

    it('quotes cells containing newlines', () => {
      const input = JSON.stringify([{ notes: 'line1\nline2' }]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `notes\r\n"line1\nline2"`
      );
    });
  });

  describe('delimiters', () => {
    it('uses semicolon as delimiter', () => {
      const input = JSON.stringify([{ name: 'Alice', age: 30 }]);

      expect(
        convertJsonToCsv(input, { ...defaultOptions, delimiter: ';' }).result
      ).toBe(`name;age\r\nAlice;30`);
    });

    it('uses tab as delimiter', () => {
      const input = JSON.stringify([{ name: 'Alice', age: 30 }]);

      expect(
        convertJsonToCsv(input, { ...defaultOptions, delimiter: '\t' }).result
      ).toBe(`name\tage\r\nAlice\t30`);
    });
  });

  describe('null and undefined values', () => {
    it('converts null values to empty strings', () => {
      const input = JSON.stringify([{ name: 'Alice', age: null }]);

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `name,age\r\nAlice,`
      );
    });
  });

  describe('errors', () => {
    it('throws on invalid JSON', () => {
      // A single malformed line isn't NDJSON, so parseJsonInput re-throws
      // its own "Invalid JSON: <reason>" error (the <reason> text itself
      // comes from the JS engine's JSON.parse and varies across engines,
      // so we only assert on the stable prefix).
      expect(
        () => convertJsonToCsv('invalid json', defaultOptions).result
      ).toThrow(/^Invalid JSON: /);
    });

    it('throws on bare primitive', () => {
      expect(() => convertJsonToCsv('42', defaultOptions)).toThrow(
        'JSON input must be an object or array of objects, not a bare primitive.'
      );
    });

    it('throws when no data rows are found', () => {
      expect(
        () => convertJsonToCsv(JSON.stringify([{}, {}]), defaultOptions).result
      ).toThrow('No data found in the provided JSON.');
    });
  });

  describe('NDJSON (newline-delimited JSON)', () => {
    it('converts objects on separate lines without an array wrapper', () => {
      const input = [
        '{"key1": "AAA", "key2": "XXX"}',
        '{"key1": "BBB", "key2": "YYY"}',
        '{"key1": "CCC", "key2": "ZZZ"}'
      ].join('\n');

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `key1,key2\r\nAAA,XXX\r\nBBB,YYY\r\nCCC,ZZZ`
      );
    });

    it('ignores blank lines between NDJSON records', () => {
      const input = '{"a": 1}\n\n{"a": 2}\n';

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `a\r\n1\r\n2`
      );
    });

    it('handles sparse keys across NDJSON records', () => {
      const input = '{"a": 1}\n{"b": 2}';

      expect(convertJsonToCsv(input, defaultOptions).result).toBe(
        `a,b\r\n1,\r\n,2`
      );
    });

    it('still throws when one NDJSON line is not valid JSON', () => {
      // Two non-blank lines triggers the NDJSON path; the failing line's
      // 1-based line number (2) is reported alongside the parse error.
      const input = '{"a": 1}\nnot json';

      expect(() => convertJsonToCsv(input, defaultOptions).result).toThrow(
        /^Invalid JSON at line 2: /
      );
    });
  });
});
