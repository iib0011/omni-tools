import { InitialValuesType } from './types';
import { beautifyJson } from '../../json/prettify/service';
import { minifyJson } from '../../json/minify/service';
import {
  parseCsvValue,
  containsOnlyCustomCharAndSpaces,
  splitCsvLine
} from '@utils/csv';

export function convertTsvToJson(
  input: string,
  options: InitialValuesType
): string {
  if (!input) return '';
  const lines = input.split('\n');
  const result: any[] = [];
  let headers: string[] = [];

  // Filter out comments and empty lines
  const validLines = lines.filter((line) => {
    const trimmedLine = line.trim();
    return (
      trimmedLine &&
      (!options.skipEmptyLines ||
        !containsOnlyCustomCharAndSpaces(trimmedLine, options.delimiter)) &&
      !trimmedLine.startsWith(options.comment)
    );
  });

  if (validLines.length === 0) {
    return '[]';
  }

  // Parse headers if enabled
  if (options.useHeaders) {
    headers = splitCsvLine(validLines[0], options.delimiter, options.quoteChar);
    validLines.shift();
  }

  // Parse data lines
  for (const line of validLines) {
    const values = splitCsvLine(line, options.delimiter, options.quoteChar);

    if (options.useHeaders) {
      const obj: Record<string, any> = {};
      headers.forEach((header, i) => {
        obj[header] = parseCsvValue(values[i], options.dynamicTypes);
      });
      result.push(obj);
    } else {
      result.push(values.map((v) => parseCsvValue(v, options.dynamicTypes)));
    }
  }

  return options.indentationType === 'none'
    ? minifyJson(JSON.stringify(result)).result
    : beautifyJson(JSON.stringify(result), options);
}
