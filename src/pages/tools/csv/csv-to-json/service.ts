import {
  parseCsvValue,
  containsOnlyCustomCharAndSpaces,
  splitCsvLine
} from '@utils/csv';
import { InitialValuesType } from './types';

const defaultOptions: InitialValuesType = {
  delimiter: ',',
  quoteChar: '"',
  comment: '#',
  useHeaders: true,
  skipEmptyLines: true,
  dynamicTypes: true
};

export const convertCsvToJson = (
  csv: string,
  options: Partial<InitialValuesType> = {}
): string => {
  const opts = { ...defaultOptions, ...options };
  const lines = csv.split('\n');
  const result: any[] = [];
  let headers: string[] = [];

  // Filter out comments and empty lines
  const validLines = lines.filter((line) => {
    const trimmedLine = line.trim();
    return (
      trimmedLine &&
      (!opts.skipEmptyLines ||
        !containsOnlyCustomCharAndSpaces(trimmedLine, opts.delimiter)) &&
      !trimmedLine.startsWith(opts.comment)
    );
  });

  if (validLines.length === 0) {
    return '[]';
  }

  // Parse headers if enabled
  if (opts.useHeaders) {
    headers = splitCsvLine(validLines[0], opts.delimiter, opts.quoteChar);
    validLines.shift();
  }

  // Parse data lines
  for (const line of validLines) {
    const values = splitCsvLine(line, opts.delimiter, opts.quoteChar);

    if (opts.useHeaders) {
      const obj: Record<string, any> = {};
      headers.forEach((header, i) => {
        obj[header] = parseCsvValue(values[i], opts.dynamicTypes);
      });
      result.push(obj);
    } else {
      result.push(values.map((v) => parseCsvValue(v, opts.dynamicTypes)));
    }
  }

  return JSON.stringify(result, null, 2);
};
