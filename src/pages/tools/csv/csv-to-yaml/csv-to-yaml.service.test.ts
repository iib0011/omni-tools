import { describe, it, expect } from 'vitest';
import { main } from './service';
import { InitialValuesType } from './types';

// filepath: c:\CODE\omni-tools\src\pages\tools\csv\csv-to-yaml\csv-to-yaml.service.test.ts
describe('main', () => {
  const defaultOptions: InitialValuesType = {
    csvSeparator: ',',
    quoteCharacter: '"',
    commentCharacter: '#',
    emptyLines: false,
    headerRow: true,
    spaces: 2
  };

  it('should return empty string for empty input', () => {
    const result = main('', defaultOptions);
    expect(result).toEqual('');
  });

  it('should return this if header is set to false', () => {
    const options = { ...defaultOptions, headerRow: false };
    const result = main('John,30\nEmma,50', options);
    expect(result).toEqual('-\n  - John\n  - 30\n-\n  - Emma\n  - 50');
  });

  it('should return this header is set to true', () => {
    const options = { ...defaultOptions };
    const result = main('Name,Age\nJohn,30\nEmma,50', options);
    expect(result).toEqual(
      '-\n  Name: John\n  Age: 30\n-\n  Name: Emma\n  Age: 50'
    );
  });

  it('should return this header is set to true and comment flag set', () => {
    const options = { ...defaultOptions, commentcharacter: '#' };
    const result = main('Name,Age\nJohn,30\n#Emma,50', options);
    expect(result).toEqual('-\n  Name: John\n  Age: 30');
  });

  it('should return this header is set to true and spaces is set to 3', () => {
    const options = { ...defaultOptions, spaces: 3 };
    const result = main('Name,Age\nJohn,30\nEmma,50', options);
    expect(result).toEqual(
      '-\n   Name: John\n   Age: 30\n-\n   Name: Emma\n   Age: 50'
    );
  });

  it('should quote values that are not valid as plain YAML', () => {
    const input = 'name,note\nBob,"hi: there #1"\nAnn,- x\nEve,[a\nJoe,@joe';
    expect(main(input, defaultOptions)).toEqual(
      [
        '-\n  name: Bob\n  note: "hi: there #1"',
        '-\n  name: Ann\n  note: "- x"',
        '-\n  name: Eve\n  note: "[a"',
        '-\n  name: Joe\n  note: "@joe"'
      ].join('\n')
    );
  });

  it('should escape quotes and backslashes in quoted values', () => {
    const options = { ...defaultOptions, headerRow: false };
    expect(main('"""C:\\dir"": yes"', options)).toEqual(
      '-\n  - "\\"C:\\\\dir\\": yes"'
    );
  });

  it('should quote headers that are not valid as plain YAML', () => {
    expect(
      main('#id,a: b\n1,2', { ...defaultOptions, commentCharacter: '' })
    ).toEqual('-\n  "#id": 1\n  "a: b": 2');
  });

  it('should quote values that YAML would change', () => {
    const options = { ...defaultOptions, headerRow: false };
    expect(main('02134,NO,-5,0,0.5,a:b,x#y', options)).toEqual(
      '-\n  - "02134"\n  - "NO"\n  - -5\n  - 0\n  - 0.5\n  - a:b\n  - x#y'
    );
  });
});
