const fixTrailingCommas = (json: string): string =>
  // Match strings first, so that a comma inside a string is never removed
  json.replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, '$1');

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
  format: 'text' | 'json'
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
      errors.push(`First JSON: ${parsed1.error}`);
    }
    if (!parsed2.valid) {
      errors.push(`Second JSON: ${parsed2.error}`);
    }
    throw new Error(errors.join('\n\n'));
  }

  // Compare the valid JSON objects
  if (format === 'json') {
    const diffs = findDifferencesJSON(parsed1.data, parsed2.data);
    return JSON.stringify(diffs);
  } else {
    const differences = findDifferencesText(parsed1.data, parsed2.data);
    if (differences.length === 0) {
      return 'No differences found';
    }
    return differences.join('\n');
  }
};

const isObjectOrArray = (value: any): boolean =>
  typeof value === 'object' && value !== null;

const formatMismatch = (value1: any, value2: any): string =>
  typeof value1 === typeof value2 && typeof value1 !== 'object'
    ? `Mismatch: ${value1} != ${value2}`
    : `Mismatch: ${JSON.stringify(value1)} != ${JSON.stringify(value2)}`;

const findDifferencesText = (
  value1: any,
  value2: any,
  path: string[] = []
): string[] => {
  if (
    !isObjectOrArray(value1) ||
    !isObjectOrArray(value2) ||
    Array.isArray(value1) !== Array.isArray(value2)
  ) {
    return value1 === value2
      ? []
      : [`${path.join('.') || 'root'}: ${formatMismatch(value1, value2)}`];
  }

  const differences: string[] = [];

  // Compare all keys of the first value
  for (const key of Object.keys(value1)) {
    const currentPath = [...path, key];

    if (Object.hasOwn(value2, key)) {
      differences.push(
        ...findDifferencesText(value1[key], value2[key], currentPath)
      );
    } else {
      differences.push(`${currentPath.join('.')}: Missing in second JSON`);
    }
  }

  // Check for keys of the second value that don't exist in the first one
  for (const key of Object.keys(value2)) {
    if (!Object.hasOwn(value1, key)) {
      differences.push(`${[...path, key].join('.')}: Missing in first JSON`);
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
