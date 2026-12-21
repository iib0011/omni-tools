import { containsOnlyDigits } from '@utils/string';

function compute(input: string) {
  if (!containsOnlyDigits(input)) {
    return '';
  }
  const days = parseFloat(input);
  const hours = (days * 24).toFixed(6);
  return parseFloat(hours);
}

export function convertDaysToHours(
  input: string,
  hoursFlag: boolean,
  unit = 'hours'
): string {
  const result: string[] = [];

  const lines = input.split('\n');

  lines.forEach((line) => {
    const parts = line.split(' ');
    const days = parts[0]; // Extract the number before the space
    const hours = compute(days);
    result.push(hoursFlag ? `${hours} ${unit}` : `${hours}`);
  });

  return result.join('\n');
}
