import { InitialValuesType } from './types';
import { XMLValidator } from 'fast-xml-parser';

const INDENT = '  ';

// Comments, CDATA, processing instructions, a doctype with a DTD, tags and text.
const XML_TOKENS =
  /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?]]>|<\?[\s\S]*?\?>|<!DOCTYPE[^[>]*\[[\s\S]*?]\s*>|<(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/g;

type XmlNode = { source: string; children?: XmlNode[]; end?: string };

const isBlank = (node: XmlNode) => /^[ \t\r\n]*$/.test(node.source);
const isText = (node: XmlNode) => /^([^<]|<!\[CDATA\[)/.test(node.source);

function formatTag(tag: string, preserveAttributes: boolean): string {
  if (!preserveAttributes) {
    return tag.replace(/^(<[^\s/>]+)[\s\S]*?(\/?>)$/, '$1$2');
  }

  // Put all attributes on one line without touching their values.
  return tag
    .replace(/"[^"]*"|'[^']*'|\s+/g, (part) => (part.trim() ? part : ' '))
    .replace(/ (\/?>)$/, '$1');
}

function parseNodes(input: string, preserveAttributes: boolean): XmlNode[] {
  const root: XmlNode[] = [];
  const parents: XmlNode[] = [];

  for (const token of input.match(XML_TOKENS) ?? []) {
    if (token.startsWith('</')) {
      parents.pop()!.end = token;
      continue;
    }

    const node: XmlNode = { source: token };
    (parents.at(-1)?.children ?? root).push(node);

    if (/^<[^!?]/.test(token)) {
      node.source = formatTag(token, preserveAttributes);
      if (!token.endsWith('/>')) {
        node.children = [];
        parents.push(node);
      }
    }
  }

  return root;
}

const toSource = ({ source, children = [], end = '' }: XmlNode): string =>
  source + children.map(toSource).join('') + end;

function formatNode(node: XmlNode, indent: string): string {
  const children = node.children?.filter((child) => !isBlank(child)) ?? [];

  // Whitespace next to text is part of the content, so leave it as it is.
  if (children.length === 0 || children.some(isText)) {
    return indent + toSource(node);
  }

  return [
    indent + node.source,
    ...children.map((child) => formatNode(child, indent + INDENT)),
    indent + node.end
  ].join('\n');
}

export function beautifyXml(input: string, options: InitialValuesType): string {
  const valid = XMLValidator.validate(input);
  if (valid !== true) {
    if (typeof valid === 'object' && valid.err) {
      return `Invalid XML: ${valid.err.msg} (line ${valid.err.line}, col ${valid.err.col})`;
    }
    return 'Invalid XML';
  }

  return parseNodes(input.replace(/^\uFEFF/, ''), options.preserveAttributes)
    .filter((node) => !isBlank(node))
    .map((node) => formatNode(node, ''))
    .join('\n');
}
