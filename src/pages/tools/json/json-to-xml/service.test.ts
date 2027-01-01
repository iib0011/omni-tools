import { describe, expect, it } from 'vitest';
import { convertJsonToXml } from './service';

const defaultOptions: Parameters<typeof convertJsonToXml>[1] = {
  indentationType: 'none',
  addMetaTag: false
};

describe('convertJsonToXml', () => {
  it('converts basic objects to XML', () => {
    const result = convertJsonToXml(
      JSON.stringify({ name: 'Alice', active: true }),
      defaultOptions
    ).result;

    expect(result).toBe('<root><name>Alice</name><active>true</active></root>');
  });

  it('normalizes JSON keys into valid XML tag names', () => {
    const result = convertJsonToXml(
      JSON.stringify({
        'hello world': 'value',
        '1st place': 'gold',
        'a<b': 'xss',
        '': 'empty'
      }),
      defaultOptions
    ).result;

    expect(result).toBe(
      '<root><hello_world>value</hello_world><_1st_place>gold</_1st_place><a_b>xss</a_b><_>empty</_></root>'
    );
  });

  it('repeats the tag of a key for each item of its array', () => {
    const result = convertJsonToXml(JSON.stringify({ tag: ['a', { b: 1 }] }), {
      ...defaultOptions,
      indentationType: 'space'
    }).result;

    expect(result).toBe(
      '<root>\n  <tag>a</tag>\n  <tag>\n    <b>1</b>\n  </tag>\n</root>'
    );
  });

  it('converts the items of arrays within arrays', () => {
    const result = convertJsonToXml(
      JSON.stringify({ rows: [[1, 2], [{ id: 3 }]] }),
      defaultOptions
    ).result;

    expect(result).toBe(
      '<root><rows><item>1</item><item>2</item></rows><rows><item><id>3</id></item></rows></root>'
    );
  });

  it('converts a root array of arrays', () => {
    const result = convertJsonToXml(
      JSON.stringify([[{ id: 1 }], ['a', 'b']]),
      defaultOptions
    ).result;

    expect(result).toBe(
      '<root><item><item><id>1</id></item></item><item><item>a</item><item>b</item></item></root>'
    );
  });

  it('leaves the tag of a null array item empty, as for a null value', () => {
    const result = convertJsonToXml(
      JSON.stringify({ a: null, b: [null] }),
      defaultOptions
    ).result;

    expect(result).toBe('<root><a></a><b></b></root>');
  });

  it('guards against deep nesting of arrays', () => {
    const input = `${'['.repeat(102)}${']'.repeat(102)}`;

    expect(() => convertJsonToXml(input, defaultOptions)).toThrow(
      'JSON nesting exceeds maximum depth of 100.'
    );
  });

  it('guards against excessive JSON nesting', () => {
    const input = JSON.stringify(createNestedObject(101));

    expect(() => convertJsonToXml(input, defaultOptions)).toThrow(
      'JSON nesting exceeds maximum depth of 100.'
    );
  });
});

const createNestedObject = (depth: number): object => {
  let current: Record<string, unknown> = { value: 'end' };

  for (let index = 0; index < depth; index += 1) {
    current = { item: current };
  }

  return current;
};
