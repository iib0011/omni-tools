import { InitialValuesType } from './types';

export function encodeString(
  input: string,
  options: InitialValuesType
): string {
  if (!input) return '';
  if (!options.nonSpecialChar) {
    return encodeURIComponent(input);
  }

  return Array.from(new TextEncoder().encode(input))
    .map((byte) => `%${byte.toString(16).toUpperCase().padStart(2, '0')}`)
    .join('');
}
