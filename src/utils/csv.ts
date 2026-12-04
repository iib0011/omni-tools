/**
 * Parses a CSV string into rows while respecting quoted delimiters and newlines.
 */
function parseCsv(
  input: string,
  delimiter: string = ',',
  quoteChar: string = '"'
): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    const nextChar = input[i + 1];

    if (char === quoteChar) {
      if (inQuotes && nextChar === quoteChar) {
        cell += quoteChar;
        i++;
      } else if (inQuotes) {
        inQuotes = false;
      } else if (cell.trim() === '') {
        inQuotes = true;
      } else {
        // A quote in an unquoted value is literal data.
        cell += char;
      }
      continue;
    }

    if (char === delimiter && !inQuotes) {
      row.push(cell.trim());
      cell = '';
      continue;
    }

    if (char === '\n' && !inQuotes) {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
      continue;
    }

    if (char === '\r' && nextChar === '\n' && !inQuotes) {
      // CRLF is handled by the following newline branch.
      continue;
    }

    cell += char;
  }

  if (cell !== '' || row.length > 0 || input.length === 0) {
    row.push(cell.trim());
    rows.push(row);
  }

  return rows;
}

/**
 * Parses one CSV line into cells using the shared quote-aware parser.
 * @param {string} line - The CSV line.
 * @param {string} delimiter - The character used to separate cells.
 * @param {string} quoteChar - The character used to quote values.
 * @returns {string[]} - The cells in the CSV line.
 */
function splitCsvLine(
  line: string,
  delimiter: string = ',',
  quoteChar: string = '"'
): string[] {
  return parseCsv(line, delimiter, quoteChar)[0] ?? [];
}

/**
 * Splits a CSV string into rows, skipping any blank lines.
 * @param {string} input - The CSV input string.
 * @param {string} commentCharacter - The character used to denote comments.
 * @returns {string[][]} - The CSV rows as a 2D array.
 */
export function splitCsv(
  input: string,
  deleteComment: boolean,
  commentCharacter: string,
  deleteEmptyLines: boolean,
  delimiter: string = ',',
  quoteChar: string = '"'
): string[][] {
  let rows = parseCsv(input, delimiter, quoteChar);

  // Remove comments if deleteComment is true
  if (deleteComment && commentCharacter) {
    rows = rows.filter((row) => !row[0].trim().startsWith(commentCharacter));
  }

  // Remove empty lines if deleteEmptyLines is true
  if (deleteEmptyLines) {
    rows = rows.filter((row) => row.some((cell) => cell.trim() !== ''));
  }

  return rows;
}

/**
 * Gets the headers from a CSV string.
 * @param {string} input - The CSV input string.
 * @param {string} csvSeparator - The character used to separate values in the CSV.
 * @param {string} quoteChar - The character used to quotes csv values.
 * @param {string} commentCharacter - The character used to denote comments.
 * @returns {string[]} - The CSV header as a 1D array.
 */
export function getCsvHeaders(
  csvString: string,
  csvSeparator: string = ',',
  quoteChar: string = '"',
  commentCharacter?: string
): string[] {
  const lines = csvString.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();

    if (
      trimmed === '' ||
      (commentCharacter && trimmed.startsWith(commentCharacter))
    ) {
      continue; // skip empty or commented lines
    }

    const headerLine = splitCsvLine(trimmed, csvSeparator, quoteChar);
    return headerLine.map((h) => h.replace(/^\uFEFF/, '').trim());
  }

  return [];
}
