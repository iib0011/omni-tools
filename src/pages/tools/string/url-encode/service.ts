import { InitialValuesType } from './types';

export function encodeString(
  input: string,
  options: InitialValuesType
): string {
  if (!input) return '';
  if (!options.nonSpecialChar) {
    return encodeURIComponent(input);
  }

  const bytes = new TextEncoder().encode(input);
  let result = '';
  for (const byte of bytes) {
    result += '%' + byte.toString(16).toUpperCase().padStart(2, '0');
  }
  return result;
}
