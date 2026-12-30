import { compareJson } from './service';

describe('compareJson', () => {
  it('should identify missing properties', () => {
    const json1 = '{"name": "John", "age": 30}';
    const json2 = '{"name": "John"}';

    expect(compareJson(json1, json2, 'text')).toContain(
      'age: Missing in second JSON'
    );
  });

  it('should identify value mismatches', () => {
    const json1 = '{"name": "John", "age": 30}';
    const json2 = '{"name": "John", "age": 25}';

    expect(compareJson(json1, json2, 'text')).toContain(
      'age: Mismatch: 30 != 25'
    );
  });

  it('should handle nested objects', () => {
    const json1 = '{"person": {"name": "John", "age": 30}}';
    const json2 = '{"person": {"name": "Jane", "age": 30}}';

    expect(compareJson(json1, json2, 'text')).toContain(
      'person.name: Mismatch: John != Jane'
    );
  });

  it('should return JSON format when specified', () => {
    const json1 = '{"name": "John", "age": 30}';
    const json2 = '{"name": "Jane", "age": 25}';

    const result = compareJson(json1, json2, 'json');
    const parsed = JSON.parse(result);

    expect(parsed).toHaveProperty('name');
    expect(parsed).toHaveProperty('age');
  });

  it('should handle arrays', () => {
    const json1 = '{"numbers": [1, 2, 3]}';
    const json2 = '{"numbers": [1, 2, 4]}';

    expect(compareJson(json1, json2, 'text')).toContain(
      'numbers.2: Mismatch: 3 != 4'
    );
  });

  it('should return "No differences found" for identical JSONs', () => {
    const json1 = '{"name": "John", "age": 30}';
    const json2 = '{"name": "John", "age": 30}';

    expect(compareJson(json1, json2, 'text')).toBe('No differences found');
  });

  it('should throw error for invalid JSON', () => {
    const json1 = '{"name": "John"';
    const json2 = '{"name": "John"}';

    expect(() => compareJson(json1, json2, 'text')).toThrow();
  });

  it('should compare values that are not objects', () => {
    expect(compareJson('1', '2', 'text')).toBe('root: Mismatch: 1 != 2');
    expect(compareJson('null', '{"a": 1}', 'text')).toBe(
      'root: Mismatch: null != {"a":1}'
    );
  });

  it('should tell an array from an object', () => {
    expect(compareJson('{"a": []}', '{"a": {}}', 'text')).toBe(
      'a: Mismatch: [] != {}'
    );
    expect(compareJson('["x"]', '{"0": "x"}', 'text')).toBe(
      'root: Mismatch: ["x"] != {"0":"x"}'
    );
  });

  it('should show the type when only the type differs', () => {
    expect(compareJson('{"a": "1"}', '{"a": 1}', 'text')).toBe(
      'a: Mismatch: "1" != 1'
    );
  });

  it('should show the value of an object that is not one in the other JSON', () => {
    expect(compareJson('{"a": {"b": 1}}', '{"a": null}', 'text')).toBe(
      'a: Mismatch: {"b":1} != null'
    );
  });

  it('should find keys that every object inherits', () => {
    expect(compareJson('{"a": 1}', '{"a": 1, "constructor": 2}', 'text')).toBe(
      'constructor: Missing in first JSON'
    );
  });

  it('should ignore trailing commas but not commas inside strings', () => {
    expect(compareJson('{"a": [1, 2,],\n}', '{"a": [1, 2]}', 'text')).toBe(
      'No differences found'
    );
    expect(compareJson('{"a": "x,}"}', '{"a": "x}"}', 'text')).toBe(
      'a: Mismatch: x,} != x}'
    );
    expect(
      compareJson('{"a": "\\",]", "b": 1,}', '{"a": "\\"]", "b": 1}', 'text')
    ).toBe('a: Mismatch: ",] != "]');
  });
});
