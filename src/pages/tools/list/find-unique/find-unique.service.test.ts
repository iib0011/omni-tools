import { describe, expect } from 'vitest';

import { findUniqueCompute } from './service';

describe('TopItemsList Function', () => {
  test('should return unique items ignoring case sensitivity', () => {
    const input = 'apple,banana,Apple,orange,Banana,apple';
    const result = findUniqueCompute(
      'symbol',
      ',',
      '\n',
      input,
      true,
      true,
      false,
      true
    );
    expect(result).toBe('orange');
  });

  test('should return unique items considering case sensitivity', () => {
    const input = 'apple,banana,Apple,orange,Banana,apple';
    const result = findUniqueCompute(
      'symbol',
      ',',
      '\n',
      input,
      true,
      true,
      true,
      true
    );
    expect(result).toBe('banana\nApple\norange\nBanana');
  });

  test('should return all unique items ignoring case sensitivity', () => {
    const input = 'apple,banana,Apple,orange,Banana,apple';
    const result = findUniqueCompute(
      'symbol',
      ',',
      '\n',
      input,
      true,
      true,
      false,
      false
    );
    expect(result).toBe('apple\nbanana\norange');
  });

  test('should return all unique items considering case sensitivity', () => {
    const input = 'apple,banana,Apple,orange,Banana,apple';
    const result = findUniqueCompute(
      'symbol',
      ',',
      '\n',
      input,
      true,
      true,
      true,
      false
    );
    expect(result).toBe('apple\nbanana\nApple\norange\nBanana');
  });

  test('should handle empty items deletion', () => {
    const input = 'apple,,banana, ,orange';
    const result = findUniqueCompute(
      'symbol',
      ',',
      '\n',
      input,
      true,
      true,
      false,
      false
    );
    expect(result).toBe('apple\nbanana\norange');
  });

  test('should handle trimming items', () => {
    const input = ' apple , banana , orange ';
    const result = findUniqueCompute(
      'symbol',
      ',',
      '\n',
      input,
      false,
      false,
      false,
      false
    );
    expect(result).toBe(' apple \n banana \n orange ');
  });

  test('should handle regex split', () => {
    const input = 'apple banana orange';
    const result = findUniqueCompute(
      'regex',
      '\\s+',
      '\n',
      input,
      false,
      false,
      false,
      false
    );
    expect(result).toBe('apple\nbanana\norange');
  });

  test('should treat a typed \\n separator as a line break', () => {
    const result = findUniqueCompute(
      'symbol',
      '\\n',
      '\\n',
      'apple\nbanana\napple',
      true,
      true,
      false,
      false
    );
    expect(result).toBe('apple\nbanana');
  });
});
