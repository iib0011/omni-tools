import { joinCsv, splitCsv } from '@utils/csv';

function compute(rows: string[][], columnCount: number): string[][] {
  const result: string[][] = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    for (let j = 0; j < columnCount; j++) {
      if (!result[j]) {
        result[j] = [];
      }
      result[j][i] = row[j];
    }
  }
  return result;
}
export function csvRowsToColumns(
  input: string,
  emptyValuesFilling: boolean,
  customFiller: string,
  commentCharacter: string
): string {
  if (!input) {
    return '';
  }

  const rows = splitCsv(input, true, commentCharacter, false).filter(
    (row) => row.length > 1 || row[0] !== ''
  );
  const columnCount = Math.max(...rows.map((row) => row.length));
  for (let i = 0; i < rows.length; i++) {
    for (let j = 0; j < columnCount; j++) {
      if (!rows[i][j]) {
        rows[i][j] = emptyValuesFilling ? '' : customFiller;
      }
    }
  }
  return joinCsv(compute(rows, columnCount));
}
