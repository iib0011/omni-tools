// Matches ASS/SSA event lines, e.g.
// Dialogue: 0,0:00:01.00,0:00:03.50,Default,,0,0,0,,Some text
// Capture groups: 1 = prefix up to and including the comma before Start,
// 2 = Start, 3 = End, 4 = everything after End (style, text, ...)
const ASS_EVENT_REGEX =
  /^(\s*(?:Dialogue|Comment):[^,]*,)(\d+:\d{1,2}:\d{1,2}(?:[.,]\d{1,3})?),(\d+:\d{1,2}:\d{1,2}(?:[.,]\d{1,3})?)(,.*)$/i;

// Matches SRT (00:01:02,345) and WebVTT (00:01:02.345 or 01:02.345) timestamps
const TIMESTAMP_REGEX = /(?:(\d{1,}):)?(\d{1,2}):(\d{2})([.,])(\d{1,3})/g;

// Whole-string version used to parse user-entered reference times
const SINGLE_TIME_REGEX =
  /^\s*(?:(\d+):)?(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?\s*$/;

function toMs(
  hours: string | undefined,
  minutes: string,
  seconds: string,
  millis: string | undefined
): number {
  return (
    (hours ? parseInt(hours, 10) : 0) * 3600000 +
    parseInt(minutes, 10) * 60000 +
    parseInt(seconds, 10) * 1000 +
    (millis ? parseInt(millis.padEnd(3, '0'), 10) : 0)
  );
}

function formatTimestamp(
  totalMs: number,
  separator: string,
  includeHours: boolean
): string {
  const ms = totalMs % 1000;
  const totalSeconds = Math.floor(totalMs / 1000);
  const s = totalSeconds % 60;
  const m = Math.floor(totalSeconds / 60) % 60;
  const h = Math.floor(totalSeconds / 3600);
  const pad = (n: number, len = 2) => n.toString().padStart(len, '0');
  const base = `${pad(m)}:${pad(s)}${separator}${pad(ms, 3)}`;
  return includeHours ? `${pad(h)}:${base}` : base;
}

/** Formats milliseconds as an ASS timestamp: H:MM:SS.cc (centiseconds). */
function formatAssTimestamp(totalMs: number): string {
  const totalCs = Math.round(totalMs / 10);
  const cs = totalCs % 100;
  const totalSeconds = Math.floor(totalCs / 100);
  const s = totalSeconds % 60;
  const m = Math.floor(totalSeconds / 60) % 60;
  const h = Math.floor(totalSeconds / 3600);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${h}:${pad(m)}:${pad(s)}.${pad(cs)}`;
}

/**
 * Parses a user-entered time such as "00:01:02,500", "1:02.5", "01:02"
 * into milliseconds. Returns null if it is not a valid time.
 */
export function parseTime(value: string): number | null {
  const match = SINGLE_TIME_REGEX.exec(value);
  if (!match) return null;
  const [, h, m, s, ms] = match;
  if (parseInt(m, 10) > 59 || parseInt(s, 10) > 59) return null;
  return toMs(h, m, s, ms);
}

/**
 * Applies a function to every timestamp on cue timing lines (lines containing
 * "-->") and ASS/SSA Dialogue/Comment events, keeping separators and the
 * hours part of the original format. Results are rounded (to centiseconds for
 * ASS, which has no finer precision) and clamped to zero.
 */
function transformTimestamps(
  input: string,
  transform: (ms: number) => number
): string {
  return input
    .split(/(\r?\n)/)
    .map((line) => {
      const ass = ASS_EVENT_REGEX.exec(line);
      if (ass) {
        const [, prefix, start, end, rest] = ass;
        const convert = (time: string) => {
          const ms = parseTime(time);
          if (ms === null) return time;
          return formatAssTimestamp(Math.max(0, transform(ms)));
        };
        return `${prefix}${convert(start)},${convert(end)}${rest}`;
      }
      if (!line.includes('-->')) return line;
      return line.replace(TIMESTAMP_REGEX, (_match, h, m, s, sep, ms) => {
        const out = Math.max(0, Math.round(transform(toMs(h, m, s, ms))));
        return formatTimestamp(out, sep, h !== undefined || out >= 3600000);
      });
    })
    .join('');
}

/**
 * Shifts every timestamp in an SRT, WebVTT or ASS/SSA subtitle file by a fixed offset
 * in milliseconds. A positive offset makes subtitles appear later, a negative
 * one earlier. Timestamps that would become negative are clamped to zero.
 */
export function shiftSubtitles(input: string, offsetMs: number): string {
  if (!input) return '';
  if (!Number.isFinite(offsetMs)) return input;

  const offset = Math.round(offsetMs);
  return transformTimestamps(input, (ms) => ms + offset);
}

/**
 * Two-point (linear) sync. Given where two cues currently are
 * (firstOriginal, lastOriginal) and where they should be
 * (firstCorrect, lastCorrect), every timestamp is stretched and shifted so
 * those two points land exactly on their targets. Fixes drift caused by
 * framerate mismatches. All values are milliseconds.
 *
 * Returns null when the two original times are identical (the line is
 * undefined).
 */
export function twoPointSync(
  input: string,
  firstOriginal: number,
  firstCorrect: number,
  lastOriginal: number,
  lastCorrect: number
): string | null {
  if (!input) return '';
  if (firstOriginal === lastOriginal) return null;

  const scale = (lastCorrect - firstCorrect) / (lastOriginal - firstOriginal);
  if (scale <= 0) return null;
  const offset = firstCorrect - scale * firstOriginal;

  return transformTimestamps(input, (ms) => scale * ms + offset);
}
