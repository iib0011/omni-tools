import { expect, describe, it } from 'vitest';
import { beautifyXml } from './service';

describe('xml-beautifier', () => {
  it('beautifies valid XML', () => {
    const input = '<root><a>1</a><b>2</b></root>';
    const result = beautifyXml(input, { preserveAttributes: true });
    expect(result).toContain('<root>');
    expect(result).toContain('  <a>1</a>');
    expect(result).toContain('  <b>2</b>');
  });

  it('preserves attributes while beautifying XML', () => {
    const input = '<root><user id="42" role="admin">Alice</user></root>';
    const result = beautifyXml(input, { preserveAttributes: true });

    expect(result).toContain('<user id="42" role="admin">Alice</user>');
  });

  it('keeps values exactly as they are written', () => {
    const input =
      '<order paid="true" note="a &lt; b"><version>1.10</version><zip>00501</zip><text>&#233; &amp;</text></order>';
    const result = beautifyXml(input, { preserveAttributes: true });

    expect(result).toBe(
      [
        '<order paid="true" note="a &lt; b">',
        '  <version>1.10</version>',
        '  <zip>00501</zip>',
        '  <text>&#233; &amp;</text>',
        '</order>'
      ].join('\n')
    );
  });

  it('keeps the order of the elements, comments, CDATA and the doctype', () => {
    const input =
      '<?xml version="1.0"?><!DOCTYPE r [<!ENTITY x "y">]><r><!-- one --><a>1</a><b/><a><![CDATA[ 2 < 3 ]]></a></r>';
    const result = beautifyXml(input, { preserveAttributes: true });

    expect(result).toBe(
      [
        '<?xml version="1.0"?>',
        '<!DOCTYPE r [<!ENTITY x "y">]>',
        '<r>',
        '  <!-- one -->',
        '  <a>1</a>',
        '  <b/>',
        '  <a><![CDATA[ 2 < 3 ]]></a>',
        '</r>'
      ].join('\n')
    );
  });

  it('does not move text that is mixed with elements', () => {
    const input = '<doc><p>Hello <b>big</b> <i>world</i>!</p></doc>';
    const result = beautifyXml(input, { preserveAttributes: true });

    expect(result).toBe(
      '<doc>\n  <p>Hello <b>big</b> <i>world</i>!</p>\n</doc>'
    );
  });

  it('formats XML that is already indented', () => {
    const input = '<r>\n\n      <a\n  x="1  2"\n  y="3" />\n <b>4</b></r>\n';
    const result = beautifyXml(input, { preserveAttributes: true });

    expect(result).toBe('<r>\n  <a x="1  2" y="3"/>\n  <b>4</b>\n</r>');
    expect(beautifyXml(result, { preserveAttributes: true })).toBe(result);
  });

  it('removes attributes when they are not preserved', () => {
    const input = '<r a="1"><b c="x > y">2</b><d e="/"/></r>';
    const result = beautifyXml(input, { preserveAttributes: false });

    expect(result).toBe('<r>\n  <b>2</b>\n  <d/>\n</r>');
  });

  it('returns error for invalid XML', () => {
    const input = '<root><a>1</b></root>';
    const result = beautifyXml(input, { preserveAttributes: true });
    expect(result).toMatch(/Invalid XML/i);
  });
});
