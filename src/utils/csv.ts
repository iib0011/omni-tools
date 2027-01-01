export class UnclosedQuoteError extends Error {}

/**
 * Parses a CSV string into rows, respecting quoted delimiters and newlines.
 * Lines starting with commentCharacter are never parsed for quotes.
 * @param {string} input - The CSV input string.
 * @param {string} delimiter - The character used to separate cells.
 * @param {string} quoteChar - The character used to quote values.
 * @param {string} commentCharacter - The prefix that marks a comment line.
 * An empty string disables comment handling.
 * @param {boolean} keepComments - Whether to keep comment lines as rows.
 * @returns {string[][]} - The CSV rows as a 2D array, with cells trimmed.
 * @throws {Error} If a quoted value is never closed.
 */
function parseCsv(
  input: string,
  delimiter: string = ',',
  quoteChar: string = '"',
  commentCharacter: string = '',
  keepComments: boolean = false
): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  let sawQuote = false;

  const endCell = () => {
    row.push(cell.trim());
    cell = '';
  };

  const endRow = () => {
    endCell();
    rows.push(row);
    row = [];
    sawQuote = false;
  };

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (inQuotes) {
      if (char !== quoteChar) {
        cell += char;
      } else if (input[i + 1] === quoteChar) {
        cell += quoteChar;
        i++; // Skip the escaped quote
      } else {
        inQuotes = false;
      }
      continue;
    }

    const atRowStart = row.length === 0 && cell.trim() === '' && !sawQuote;

    if (
      atRowStart &&
      commentCharacter &&
      input.startsWith(commentCharacter, i)
    ) {
      const newline = input.indexOf('\n', i);
      const end = newline === -1 ? input.length : newline;
      if (keepComments) {
        rows.push(
          input
            .slice(i, end)
            .split(delimiter)
            .map((c) => c.trim())
        );
      }
      cell = '';
      i = end;
      continue;
    }

    if (char === quoteChar && cell.trim() === '') {
      inQuotes = true;
      sawQuote = true;
    } else if (char === delimiter) {
      endCell();
    } else if (char === '\n') {
      endRow(); // trim() removes the \r of CRLF
    } else {
      cell += char;
    }
  }

  if (inQuotes) {
    throw new UnclosedQuoteError('CSV has an unclosed quote');
  }

  if (cell !== '' || row.length > 0 || sawQuote || input.length === 0) {
    endRow();
  }

  return rows;
}

/**
 * Splits a CSV string into rows, optionally removing comments and empty lines.
 * @param {string} input - The CSV input string.
 * @param {boolean} deleteComment - Whether to remove comment lines.
 * @param {string} commentCharacter - The prefix that marks a comment line.
 * @param {boolean} deleteEmptyLines - Whether to remove empty rows.
 * @param {string} delimiter - The character used to separate cells.
 * @param {string} quoteChar - The character used to quote values.
 * @returns {string[][]} - The CSV rows as a 2D array.
 * @throws {Error} If a quoted value is never closed.
 */
export function splitCsv(
  input: string,
  deleteComment: boolean,
  commentCharacter: string,
  deleteEmptyLines: boolean,
  delimiter: string = ',',
  quoteChar: string = '"'
): string[][] {
  const rows = parseCsv(
    input,
    delimiter,
    quoteChar,
    commentCharacter,
    !deleteComment
  );

  return deleteEmptyLines
    ? rows.filter((row) => row.some((cell) => cell !== ''))
    : rows;
}

/**
 * Gets the headers: the first row that is neither blank nor a comment.
 * @param {string} csvString - The CSV input string.
 * @param {string} csvSeparator - The character used to separate cells.
 * @param {string} quoteChar - The character used to quote values.
 * @param {string} [commentCharacter] - The prefix that marks a comment line.
 * @returns {string[]} - The header cells, or an empty array if none is found.
 * @throws {Error} If a quoted value is never closed, anywhere in the input.
 */
export function getCsvHeaders(
  csvString: string,
  csvSeparator: string = ',',
  quoteChar: string = '"',
  commentCharacter?: string
): string[] {
  const rows = parseCsv(csvString, csvSeparator, quoteChar, commentCharacter);

  return rows.find((row) => row.length > 1 || row[0] !== '') ?? [];
}

/**
 * Converts a cell to a boolean, null or number when it looks like one.
 * @param {string | undefined} value - The cell, undefined if the row is short.
 * @param {boolean} dynamicTypes - Whether to convert the type.
 * @returns {string | number | boolean | null} - The converted value.
 */
export function parseCsvValue(
  value: string | undefined,
  dynamicTypes: boolean
): string | number | boolean | null {
  if (value === undefined) return '';
  if (!dynamicTypes) return value;

  const trimmed = value.trim();
  if (trimmed === '') return '';
  if (trimmed.toLowerCase() === 'true') return true;
  if (trimmed.toLowerCase() === 'false') return false;
  if (trimmed === 'null') return null;
  if (!isNaN(Number(trimmed))) return Number(trimmed);

  return value;
}

/**
 * Checks whether a line holds only delimiters and whitespace.
 * @param {string} str - The line to check.
 * @param {string} delimiter - The cell delimiter.
 * @returns {boolean} - True if the line has no content.
 */
export function containsOnlyCustomCharAndSpaces(
  str: string,
  delimiter: string
): boolean {
  const escaped = delimiter.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
  return new RegExp(`^[${escaped}\\s]*$`).test(str);
}
