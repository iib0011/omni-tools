import type { TFunction } from 'i18next';
function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function checkLeapYear(input: string, t?: TFunction<'time'>): string {
  if (!input) return '';

  const years = input
    .split('\n')
    .map((year) => year.trim())
    .filter((year) => year !== '');

  const results = years.map((yearStr) => {
    if (!/^\d{1,4}$/.test(yearStr)) {
      return (
        t?.('checkLeapYears.invalid', { year: yearStr }) ??
        `${yearStr}: Invalid year`
      );
    }

    const year = Number(yearStr);
    if (t)
      return isLeapYear(year)
        ? t('checkLeapYears.leap', { year })
        : t('checkLeapYears.common', { year });
    return `${year} ${
      isLeapYear(year) ? 'is a leap year.' : 'is not a leap year.'
    }`;
  });

  return results.join('\n');
}
