import { parseCsvValue, splitCsv } from '@utils/csv';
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

  const rows = splitCsv(
    csv,
    true,
    opts.comment,
    opts.skipEmptyLines,
    opts.delimiter,
    opts.quoteChar
  );

  if (rows.length === 0) return '[]';

  const headers = opts.useHeaders ? rows.shift() ?? [] : [];
  const result: any[] = [];

  for (const values of rows) {
    if (opts.useHeaders) {
      const obj: Record<string, any> = {};

      headers.forEach((header, i) => {
        obj[header] = parseCsvValue(values[i], opts.dynamicTypes);
      });

      result.push(obj);
    } else {
      result.push(
        values.map((value) => parseCsvValue(value, opts.dynamicTypes))
      );
    }
  }

  return JSON.stringify(result, null, 2);
};
