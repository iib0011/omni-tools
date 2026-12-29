import { InitialValuesType } from './types';
import { joinCsv, splitCsv } from '@utils/csv';

export function changeCsvSeparator(
  input: string,
  options: InitialValuesType
): string {
  if (!input) return '';

  const rows = splitCsv(
    input,
    true,
    options.commentCharacter,
    options.emptyLines,
    options.inputSeparator,
    options.inputQuoteCharacter
  );

  return joinCsv(
    rows,
    options.outputSeparator,
    options.OutputQuoteCharacter,
    options.outputQuoteAll
  );
}
