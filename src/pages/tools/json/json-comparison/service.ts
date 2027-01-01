import type { TFunction } from 'i18next';
const fixTrailingCommas = (json: string): string => {
  // Replace trailing commas in objects and arrays with proper JSON syntax
  return json
    .replace(/,\s*([}\]])/g, '$1') // Remove trailing commas in objects and arrays
    .replace(/,\s*\n\s*([}\]])/g, '\n$1'); // Also handle when the closing bracket is on a new line
};

const tryParseJSON = (
  json: string
): { valid: boolean; data?: any; error?: string } => {
  if (!json.trim()) {
    return { valid: true, data: {} };
  }

  try {
    // Try to parse after fixing trailing commas
    const fixedJson = fixTrailingCommas(json);
    const data = JSON.parse(fixedJson);
    return { valid: true, data };
  } catch (error) {
    const errorMessage =
      error instanceof SyntaxError ? error.message : 'Invalid JSON format';
    // Extract line and column info from the error message if available
    const match = errorMessage.match(/at line (\d+) column (\d+)/);
    if (match) {
      const [, line, column] = match;
      return {
        valid: false,
        error: `${errorMessage}\nLocation: Line ${line}, Column ${column}`
      };
    }
    return {
      valid: false,
      error: errorMessage
    };
  }
};

export const compareJson = (
  json1: string,
  json2: string,
  format: 'text' | 'json',
  t?: TFunction<'json'>
): string => {
  // Handle empty inputs
  if (!json1.trim() && !json2.trim()) return '';

  // Parse both JSON inputs
  const parsed1 = tryParseJSON(json1);
  const parsed2 = tryParseJSON(json2);

  // Handle parsing errors
  if (!parsed1.valid || !parsed2.valid) {
    const errors = [];
    if (!parsed1.valid) {
      errors.push(
        `${t?.('comparison.controls.firstJson') ?? 'First JSON'}: ${
          parsed1.error
        }`
      );
    }
    if (!parsed2.valid) {
      errors.push(
        `${t?.('comparison.controls.secondJson') ?? 'Second JSON'}: ${
          parsed2.error
        }`
      );
    }
    throw new Error(errors.join('\n\n'));
  }

  // Compare the valid JSON objects
  if (format === 'json') {
    const diffs = findDifferencesJSON(parsed1.data, parsed2.data);
    return JSON.stringify(diffs);
  } else {
    const differences = findDifferencesText(parsed1.data, parsed2.data, [], t);
    if (differences.length === 0) {
      return t?.('comparison.messages.identical') ?? 'No differences found';
    }
    return differences.join('\n');
  }
};

const findDifferencesText = (
  obj1: any,
  obj2: any,
  path: string[] = [],
  t?: TFunction<'json'>
): string[] => {
  const differences: string[] = [];
  const processPath = (p: string[]): string =>
    p.length ? p.join('.') : 'root';

  // Compare all keys in obj1
  for (const key in obj1) {
    const currentPath = [...path, key];

    if (!(key in obj2)) {
      differences.push(
        `${processPath(currentPath)}: ${
          t?.('comparison.messages.missingSecond') ?? 'Missing in second JSON'
        }`
      );
      continue;
    }

    const value1 = obj1[key];
    const value2 = obj2[key];

    if (
      typeof value1 === 'object' &&
      value1 !== null &&
      typeof value2 === 'object' &&
      value2 !== null
    ) {
      differences.push(...findDifferencesText(value1, value2, currentPath, t));
    } else if (value1 !== value2) {
      differences.push(
        `${processPath(currentPath)}: ${
          t?.('comparison.messages.mismatch') ?? 'Mismatch'
        }: ${value1} != ${value2}`
      );
    }
  }

  // Check for keys in obj2 that don't exist in obj1
  for (const key in obj2) {
    if (!(key in obj1)) {
      const currentPath = [...path, key];
      differences.push(
        `${processPath(currentPath)}: ${
          t?.('comparison.messages.missingFirst') ?? 'Missing in first JSON'
        }`
      );
    }
  }

  return differences;
};

const findDifferencesJSON = (obj1: any, obj2: any): Record<string, string> => {
  const result: Record<string, string> = {};

  // Compare all properties
  const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);

  for (const key of allKeys) {
    if (!(key in obj1)) {
      result[key] = 'Missing in first JSON';
    } else if (!(key in obj2)) {
      result[key] = 'Missing in second JSON';
    } else if (obj1[key] !== obj2[key]) {
      result[key] = `Mismatch: ${obj1[key]} != ${obj2[key]}`;
    }
  }

  return result;
};
