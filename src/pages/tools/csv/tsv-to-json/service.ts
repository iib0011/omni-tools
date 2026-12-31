import { InitialValuesType } from './types';
import { beautifyJson } from '../../json/prettify/service';
import { minifyJson } from '../../json/minify/service';
import { parseCsvValue, splitCsv } from '@utils/csv';

export function convertTsvToJson(
  input: string,
  options: InitialValuesType
): string {
  if (!input) return '';

  const rows = splitCsv(
    input,
    true,
    options.comment,
    options.skipEmptyLines,
    options.delimiter,
    options.quoteChar
  );

  if (rows.length === 0) return '[]';

  const headers = options.useHeaders ? rows.shift() ?? [] : [];
  const result: any[] = [];

  for (const values of rows) {
    if (options.useHeaders) {
      const obj: Record<string, any> = {};

      headers.forEach((header, i) => {
        obj[header] = parseCsvValue(values[i], options.dynamicTypes);
      });

      result.push(obj);
    } else {
      result.push(
        values.map((value) => parseCsvValue(value, options.dynamicTypes))
      );
    }
  }

  return options.indentationType === 'none'
    ? minifyJson(JSON.stringify(result)).result
    : beautifyJson(JSON.stringify(result), options);
}
