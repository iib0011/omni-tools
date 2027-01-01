import { InitialValuesType } from './types';
import { escapeMarkup } from '@utils/string';
import { normalizeXmlTagName } from '@utils/xml';
import { parseJsonInput, JsonFormat } from '@utils/json';

type JsonObject = Record<string, any>;

const MAX_JSON_DEPTH = 100;

export const convertJsonToXml = (
  json: string,
  options: InitialValuesType
): { result: string; inputFormat: JsonFormat } => {
  const { data: parsed, format: inputFormat } = parseJsonInput(json);

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('JSON root value must be an object or array.');
  }

  const chunks: string[] = [];
  const newline = options.indentationType === 'none' ? '' : '\n';

  if (options.addMetaTag) {
    chunks.push(`<?xml version="1.0" encoding="UTF-8"?>${newline}`);
  }

  chunks.push(`<root>${newline}`);

  if (Array.isArray(parsed)) {
    chunks.push(convertArrayToXml('item', parsed, options, 1));
  } else {
    chunks.push(convertObjectToXml(parsed, options, 1));
  }

  chunks.push('</root>');

  return { result: chunks.join(''), inputFormat: inputFormat };
};

const convertValueToXml = (
  tagName: string,
  value: any,
  options: InitialValuesType,
  depth: number
): string => {
  const indentation = getIndentation(options, depth);
  const newline = options.indentationType === 'none' ? '' : '\n';

  if (value === null) {
    return `${indentation}<${tagName}></${tagName}>${newline}`;
  }

  if (typeof value === 'object') {
    const children = Array.isArray(value)
      ? convertArrayToXml('item', value, options, depth + 1)
      : convertObjectToXml(value, options, depth + 1);

    return `${indentation}<${tagName}>${newline}${children}${indentation}</${tagName}>${newline}`;
  }

  return `${indentation}<${tagName}>${escapeMarkup(
    String(value)
  )}</${tagName}>${newline}`;
};

const convertArrayToXml = (
  tagName: string,
  items: any[],
  options: InitialValuesType,
  depth: number
): string => {
  assertDepth(depth);

  return items
    .map((item) => convertValueToXml(tagName, item, options, depth))
    .join('');
};

const convertObjectToXml = (
  obj: JsonObject,
  options: InitialValuesType,
  depth: number
): string => {
  assertDepth(depth);

  return Object.entries(obj)
    .map(([key, value]) => {
      const tagName = normalizeXmlTagName(key);

      // The items of an array repeat the tag of its key
      return Array.isArray(value)
        ? convertArrayToXml(tagName, value, options, depth)
        : convertValueToXml(tagName, value, options, depth);
    })
    .join('');
};

const assertDepth = (depth: number): void => {
  if (depth > MAX_JSON_DEPTH) {
    throw new Error(`JSON nesting exceeds maximum depth of ${MAX_JSON_DEPTH}.`);
  }
};

const getIndentation = (options: InitialValuesType, depth: number): string => {
  switch (options.indentationType) {
    case 'space':
      return '  '.repeat(depth);
    case 'tab':
      return '\t'.repeat(depth);
    default:
      return '';
  }
};
