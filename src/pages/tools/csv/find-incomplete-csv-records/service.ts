import type { TFunction } from 'i18next';
import { InitialValuesType } from './types';
import { splitCsv } from '@utils/csv';

function generateMessage(
  row: string[],
  lineIndex: number,
  maxLength: number,
  emptyLines: boolean,
  emptyValues: boolean,
  t?: TFunction<'csv'>
) {
  const lineNumber = lineIndex + 1;
  // check if empty lines are allowed
  if (!emptyLines && row.length === 1 && row[0] === '')
    return t
      ? t('findIncompleteCsvRecords.messages.empty', { line: lineNumber })
      : { title: 'Missing Line', message: `Line ${lineNumber} is empty.` };

  // if row legth is less than maxLength it means that there are missing columns
  if (row.length < maxLength)
    return t
      ? t('findIncompleteCsvRecords.messages.columns', {
          line: lineNumber,
          amount: maxLength - row.length
        })
      : {
          title: `Found missing column(s) on line ${lineNumber}`,
          message: `Line ${lineNumber} has ${
            maxLength - row.length
          } missing column(s).`
        };

  // if row length is equal to maxLength we should check if there are empty values
  if (row.length == maxLength && emptyValues) {
    if (t) {
      const missing = row.flatMap((cell, index) =>
        cell.trim() === ''
          ? [
              t('findIncompleteCsvRecords.messages.column', {
                index: index + 1
              })
            ]
          : []
      );
      return missing.length
        ? t('findIncompleteCsvRecords.messages.values', {
            line: lineNumber,
            columns: missing.join(
              t('findIncompleteCsvRecords.messages.separator')
            )
          })
        : null;
    }
    let missingValues = false;
    let message = `Empty values on line ${lineNumber}: `;
    row.forEach((cell, index) => {
      if (cell.trim() === '') {
        missingValues = true;
        message += `column ${index + 1}, `;
      }
    });
    if (missingValues)
      return {
        title: `Found missing values on line ${lineNumber}`,
        message: message.slice(0, -2) + '.'
      };
  }

  return null;
}
export function findIncompleteCsvRecords(
  input: string,
  options: InitialValuesType,
  t?: TFunction<'csv'>
): string {
  if (!input) return '';

  if (options.messageLimit && options.messageNumber <= 0)
    throw new Error(
      t?.('findIncompleteCsvRecords.messages.limit') ??
        'Message number must be greater than 0'
    );

  const rows = splitCsv(
    input,
    true,
    options.commentCharacter,
    options.emptyLines,
    options.csvSeparator,
    options.quoteCharacter
  );
  const maxLength = Math.max(...rows.map((row) => row.length));
  const messages = rows
    .map((row, index) =>
      generateMessage(
        row,
        index,
        maxLength,
        options.emptyLines,
        options.emptyValues,
        t
      )
    )
    .filter(Boolean)
    .map((msg) =>
      typeof msg === 'string'
        ? msg
        : `Title: ${msg!.title}\nMessage: ${msg!.message}`
    );

  return messages.length > 0
    ? options.messageLimit
      ? messages.slice(0, options.messageNumber).join('\n\n')
      : messages.join('\n\n')
    : t?.('findIncompleteCsvRecords.messages.complete') ??
        'The Csv input is complete.';
}
