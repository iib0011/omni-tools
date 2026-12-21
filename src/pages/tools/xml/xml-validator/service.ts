import type { TFunction } from 'i18next';
import { InitialValuesType } from './types';
import { XMLValidator } from 'fast-xml-parser';

export function validateXml(
  input: string,
  _options: InitialValuesType,
  t?: TFunction<'xml'>
): string {
  const result = XMLValidator.validate(input);
  if (result === true) {
    return t?.('xmlValidator.messages.valid') ?? 'Valid XML';
  } else if (typeof result === 'object' && result.err) {
    if (t)
      return t('xmlValidator.messages.invalid', {
        message: /^Expected closing tag '([^']+)'/.test(result.err.msg)
          ? t('xmlValidator.messages.expectedClosing', {
              tag: result.err.msg.split("'")[1]
            })
          : result.err.msg,
        line: result.err.line,
        col: result.err.col
      });
    return `Invalid XML: ${result.err.msg} (line ${result.err.line}, col ${result.err.col})`;
  } else {
    return t?.('xmlValidator.messages.unknown') ?? 'Invalid XML: Unknown error';
  }
}
