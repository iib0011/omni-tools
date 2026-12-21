import { toWords } from 'to-words';
import { InitialValuesType } from './types';

/**
 * Maps omni-tools' i18n language codes (stored in localStorage under 'lang')
 * to the locale codes expected by the `to-words` package.
 * Mirrors the pattern used in tools/time/crontab-guru/service.ts.
 */
const LANG_MAP: Record<string, string> = {
  en: 'en-US',
  de: 'de-DE',
  es: 'es-ES',
  fr: 'fr-FR',
  pt: 'pt-BR',
  ja: 'ja-JP',
  hi: 'hi-IN',
  nl: 'nl-NL',
  ru: 'ru-RU',
  zh: 'zh-CN'
};

const getLocaleCode = (): string => {
  const lang = localStorage.getItem('lang') || 'en';
  return lang === 'zh-TW' ? lang : LANG_MAP[lang] || 'en-US';
};

// Mandarin groups digits by ten-thousands and reads the fractional part digit
// by digit. Keep the original string so zeros and large integers stay intact.
function traditionalChineseNumber(input: string): string {
  const digits = '零一二三四五六七八九';
  const places = ['', '十', '百', '千'];
  const groups = [
    '',
    '萬',
    '億',
    '兆',
    '京',
    '垓',
    '秭',
    '穰',
    '溝',
    '澗',
    '正',
    '載'
  ];
  const match = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(input);
  if (!match || (!match[2] && !match[3])) return '';

  const [, sign, whole, fraction = ''] = match;
  const integer = whole.replace(/^0+/, '') || '0';
  if (integer.length > groups.length * 4) return '';

  let result = '';
  let pendingZero = false;
  let groupHasValue = false;
  for (let index = 0; index < integer.length; index++) {
    const digit = Number(integer[index]);
    const position = integer.length - index - 1;
    const place = position % 4;
    if (digit === 0) {
      pendingZero = result !== '';
    } else {
      if (pendingZero) result += digits[0];
      pendingZero = false;
      // 10 is 十, whereas 110 is 一百一十.
      if (digit !== 1 || place !== 1 || result) result += digits[digit];
      result += places[place];
      groupHasValue = true;
    }
    if (place === 0 && groupHasValue) {
      result += groups[position / 4];
      groupHasValue = false;
    }
  }

  const negative = sign === '-' && /[1-9]/.test(input);
  const decimal = fraction
    ? '點' + Array.from(fraction, (digit) => digits[Number(digit)]).join('')
    : '';
  return (negative ? '負' : '') + (result || digits[0]) + decimal;
}

/**
 * Converts each line of the input into words.
 * The locale is auto-detected from the user's language preference in localStorage,
 * so the output matches their selected UI language.
 *
 * Empty lines are preserved so the output line count matches the input.
 */
export function numberToWords(
  input: string,
  options: InitialValuesType
): string {
  if (!input) return '';

  const localeCode = getLocaleCode();

  return input
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (trimmed === '') return '';

      if (localeCode === 'zh-TW') return traditionalChineseNumber(trimmed);

      try {
        let result = toWords(trimmed, {
          localeCode,
          useAnd: options.useAnd
        });
        if (options.uppercase) result = result.toUpperCase();
        return result;
      } catch {
        return '';
      }
    })
    .join('\n');
}
