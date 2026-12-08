import { describe, it, expect } from 'vitest';
import { parseTime, shiftSubtitles, twoPointSync } from './service';

const srt = `1
00:00:01,000 --> 00:00:03,500
Hello there

2
00:01:59,900 --> 00:02:02,000
General Kenobi`;

describe('shiftSubtitles', () => {
  it('delays SRT subtitles with a positive offset', () => {
    const out = shiftSubtitles(srt, 2500);
    expect(out).toContain('00:00:03,500 --> 00:00:06,000');
    expect(out).toContain('00:02:02,400 --> 00:02:04,500');
    expect(out).toContain('Hello there');
  });

  it('advances subtitles with a negative offset', () => {
    const out = shiftSubtitles(srt, -500);
    expect(out).toContain('00:00:00,500 --> 00:00:03,000');
  });

  it('clamps negative timestamps to zero', () => {
    const out = shiftSubtitles(srt, -5000);
    expect(out).toContain('00:00:00,000 --> 00:00:00,000');
  });

  it('rolls over minutes and hours', () => {
    const out = shiftSubtitles('1\n00:59:59,500 --> 01:00:00,000\nx', 1000);
    expect(out).toContain('01:00:00,500 --> 01:00:01,000');
  });

  it('supports WebVTT with dots, short timestamps and cue settings', () => {
    const vtt = `WEBVTT

00:01.000 --> 00:03.000 align:start
Hi`;
    const out = shiftSubtitles(vtt, 1000);
    expect(out).toContain('00:02.000 --> 00:04.000 align:start');
    expect(out.startsWith('WEBVTT')).toBe(true);
  });

  it('does not touch dialogue that looks like a timestamp', () => {
    const text = '1\n00:00:01,000 --> 00:00:02,000\nMeet at 10:30,500 ok';
    expect(shiftSubtitles(text, 1000)).toContain('Meet at 10:30,500 ok');
  });

  it('preserves CRLF line endings', () => {
    const out = shiftSubtitles(
      '1\r\n00:00:01,000 --> 00:00:02,000\r\nHi',
      1000
    );
    expect(out).toBe('1\r\n00:00:02,000 --> 00:00:03,000\r\nHi');
  });

  it('ignores non-finite offsets', () => {
    expect(shiftSubtitles(srt, NaN)).toBe(srt);
  });

  it('returns empty string for empty input', () => {
    expect(shiftSubtitles('', 1000)).toBe('');
  });
});

describe('parseTime', () => {
  it('parses full, short and dot/comma formats', () => {
    expect(parseTime('00:01:02,500')).toBe(62500);
    expect(parseTime('01:02.5')).toBe(62500);
    expect(parseTime('1:02')).toBe(62000);
    expect(parseTime(' 01:00:00 ')).toBe(3600000);
  });

  it('rejects invalid values', () => {
    expect(parseTime('')).toBeNull();
    expect(parseTime('abc')).toBeNull();
    expect(parseTime('00:61:00')).toBeNull();
    expect(parseTime('12')).toBeNull();
  });
});

describe('twoPointSync', () => {
  const sample = `1
00:00:10,000 --> 00:00:12,000
First

2
00:01:00,000 --> 00:01:02,000
Middle

3
00:10:00,000 --> 00:10:02,000
Last`;

  it('maps both reference points exactly', () => {
    // first cue 10s -> 12s, last cue 600s -> 620s
    const out = twoPointSync(sample, 10000, 12000, 600000, 620000)!;
    expect(out).toContain('00:00:12,000 -->');
    expect(out).toContain('00:10:20,000 -->');
  });

  it('stretches timestamps linearly to fix drift', () => {
    // video runs 1% slower: 600s should become 606s, 0s stays 0s
    const out = twoPointSync(sample, 0, 0, 600000, 606000)!;
    expect(out).toContain('00:10:06,000 --> 00:10:08,020');
    expect(out).toContain('00:01:00,600 --> 00:01:02,620');
  });

  it('equals a constant shift when the offsets match', () => {
    expect(twoPointSync(sample, 10000, 13000, 600000, 603000)).toBe(
      shiftSubtitles(sample, 3000)
    );
  });

  it('returns null for degenerate input', () => {
    expect(twoPointSync(sample, 5000, 6000, 5000, 7000)).toBeNull();
    expect(twoPointSync(sample, 1000, 9000, 5000, 2000)).toBeNull();
  });

  it('handles WebVTT format', () => {
    const vtt = 'WEBVTT\n\n00:10.000 --> 00:12.000 align:start\nHi';
    const out = twoPointSync(vtt, 0, 0, 10000, 20000)!;
    expect(out).toContain('00:20.000 --> 00:24.000 align:start');
  });
});

describe('ASS / SSA support', () => {
  const ass = `[Script Info]
Title: Test
ScriptType: v4.00+

[V4+ Styles]
Format: Name, Fontname, Fontsize
Style: Default,Arial,20

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:01.00,0:00:03.50,Default,,0,0,0,,Hello, there
Comment: 0,0:01:59.90,0:02:02.00,Default,,0,0,0,,Note 0:00:05.00,0:00:06.00
Dialogue: 0,1:59:59.50,2:00:00.00,Default,,0,0,0,,{\\an8}Top`;

  it('shifts Dialogue and Comment times and leaves everything else alone', () => {
    const out = shiftSubtitles(ass, 2500);
    expect(out).toContain(
      'Dialogue: 0,0:00:03.50,0:00:06.00,Default,,0,0,0,,Hello, there'
    );
    expect(out).toContain(
      'Comment: 0,0:02:02.40,0:02:04.50,Default,,0,0,0,,Note 0:00:05.00,0:00:06.00'
    );
    expect(out).toContain('Title: Test');
    expect(out).toContain(
      'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text'
    );
    expect(out).toContain('Style: Default,Arial,20');
  });

  it('keeps single-digit hours and rolls over to larger hours', () => {
    const out = shiftSubtitles(ass, 1000);
    expect(out).toContain('Dialogue: 0,2:00:00.50,2:00:01.00,Default');
    expect(out).toContain('{\\an8}Top');
  });

  it('clamps to zero and rounds to centiseconds', () => {
    expect(shiftSubtitles(ass, -5000)).toContain(
      'Dialogue: 0,0:00:00.00,0:00:00.00,Default'
    );
    expect(shiftSubtitles(ass, 14)).toContain('0:00:01.01,0:00:03.51');
  });

  it('supports SSA Marked= prefix and CRLF', () => {
    const out = shiftSubtitles(
      'Dialogue: Marked=0,0:00:01.00,0:00:02.00,Default,,0,0,0,,Hi\r\n',
      1000
    );
    expect(out).toBe(
      'Dialogue: Marked=0,0:00:02.00,0:00:03.00,Default,,0,0,0,,Hi\r\n'
    );
  });

  it('works with two-point sync', () => {
    const out = twoPointSync(
      ass,
      parseTime('0:00:01.00')!,
      parseTime('0:00:02.00')!,
      parseTime('0:01:59.90')!,
      parseTime('0:02:00.90')!
    )!;
    expect(out).toContain('Dialogue: 0,0:00:02.00,');
    expect(out).toContain('Comment: 0,0:02:00.90,');
  });
});
