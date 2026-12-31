import { runFFmpegTask } from 'lib/ffmpeg';
import { fetchFile } from '@ffmpeg/util';
import { GifReader } from 'omggif';
import { InitialValuesType } from './types';

export type GifInfo = {
  frames: number;
  // total duration in seconds
  duration: number;
};

// Browsers and FFmpeg's GIF demuxer both play frames with a delay below
// 2 hundredths of a second at 10 hundredths, so count them the same way.
const MIN_DELAY = 2;
const DEFAULT_DELAY = 10;

export function getGifInfo(bytes: Uint8Array): GifInfo {
  const reader = new GifReader(bytes);
  const frames = reader.numFrames();
  let hundredths = 0;
  for (let i = 0; i < frames; i++) {
    const delay = reader.frameInfo(i).delay;
    hundredths += delay < MIN_DELAY ? DEFAULT_DELAY : delay;
  }
  return { frames, duration: hundredths / 100 };
}

export function buildTrimFilter(start: number, end: number): string {
  return (
    `[0:v]trim=start=${start}:end=${end},setpts=PTS-STARTPTS,` +
    'split[a][b];[a]palettegen[p];[b][p]paletteuse'
  );
}

export async function trimGif(
  input: File,
  options: InitialValuesType
): Promise<File> {
  const { start, end } = options;
  if (start < 0 || end <= start) {
    throw new Error('End time must be greater than start time');
  }

  return runFFmpegTask(async ({ ffmpeg, tempFile }) => {
    const inputName = tempFile('.gif');
    const outputName = tempFile('.gif');

    await ffmpeg.writeFile(inputName, await fetchFile(input));

    await ffmpeg.exec([
      '-i',
      inputName,
      '-filter_complex',
      buildTrimFilter(start, end),
      '-loop',
      '0',
      '-f',
      'gif',
      outputName
    ]);

    const data = await ffmpeg.readFile(outputName);
    const blob = new Blob([new Uint8Array(data as Uint8Array)], {
      type: 'image/gif'
    });

    return new File(
      [blob],
      `${input.name.replace(/\.[^/.]+$/, '')}_trimmed.gif`,
      { type: 'image/gif' }
    );
  });
}
