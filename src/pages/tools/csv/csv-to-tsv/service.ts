import { splitCsv } from '@utils/csv';

export function csvToTsv(
  input: string,
  delimiter: string,
  quoteCharacter: string,
  commentCharacter: string,
  header: boolean,
  emptyLines: boolean
): string {
  // edge case: if input is empty, return empty string
  if (!input) return '';
  const lines = input.split('\n');
  // is header is set to false, remove the first line
  if (!header) lines.shift();

  const tsvLines = lines.map((line) => {
    //  if comment character is set, remove the lines that start with it
    if (commentCharacter && line.startsWith(commentCharacter)) return '';
    // a quote that is never closed is plain text, not the start of a quoted value
    const isBalanced = line.split(quoteCharacter).length % 2 === 1;
    const [cells] = isBalanced
      ? splitCsv(line, false, '', false, delimiter, quoteCharacter)
      : [line.split(delimiter)];
    return cells.join('\t');
  });
  // if empty lines is set to true, remove the empty lines

  return !emptyLines
    ? tsvLines.join('\n')
    : tsvLines.filter((line) => line.trim() !== '').join('\n');
}
