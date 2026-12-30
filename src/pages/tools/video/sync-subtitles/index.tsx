import { Box } from '@mui/material';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { CardExampleType } from '@components/examples/ToolExamples';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import Typography from '@mui/material/Typography';
import SelectWithDesc from '@components/options/SelectWithDesc';
import { parseTime, shiftSubtitles, twoPointSync } from './service';
import { useTranslation } from 'react-i18next';

type SyncMode = 'shift' | 'twoPoint';

const initialValues = {
  mode: 'shift' as SyncMode,
  amount: '1000',
  firstOriginal: '',
  firstCorrect: '',
  lastOriginal: '',
  lastCorrect: ''
};
type InitialValuesType = typeof initialValues;

const exampleCards: CardExampleType<InitialValuesType>[] = [
  {
    title: 'Subtitles Too Early: Shift by +2500 ms',
    description:
      'The subtitles appear too early compared to the speech. We enter 2500 (2.5 seconds) to push every cue later so they match the audio.',
    sampleText: `1
00:00:01,000 --> 00:00:03,500
Hello there

2
00:00:04,000 --> 00:00:06,000
General Kenobi`,
    sampleResult: `1
00:00:03,500 --> 00:00:06,000
Hello there

2
00:00:06,500 --> 00:00:08,500
General Kenobi`,
    sampleOptions: {
      ...initialValues,
      amount: '2500'
    }
  },
  {
    title: 'Subtitles Too Late: Shift by -500 ms',
    description:
      'The subtitles appear slightly late. We enter -500 to move every cue 500 milliseconds earlier. WebVTT headers and cue settings are kept intact.',
    sampleText: `WEBVTT

00:01.000 --> 00:03.000 align:start
Hi`,
    sampleResult: `WEBVTT

00:00.500 --> 00:02.500 align:start
Hi`,
    sampleOptions: {
      ...initialValues,
      amount: '-500'
    }
  },
  {
    title: 'Shift ASS Subtitles by +1.5 Seconds',
    description:
      'ASS (Advanced SubStation Alpha) files keep their timing in the Dialogue lines, with centisecond precision. Only the start and end times are changed; styles, formatting tags and text stay as they are.',
    sampleText: `[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:01.00,0:00:03.50,Default,,0,0,0,,Hello there
Dialogue: 0,0:00:04.00,0:00:06.00,Default,,0,0,0,,{\\i1}General Kenobi{\\i0}`,
    sampleResult: `[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:02.50,0:00:05.00,Default,,0,0,0,,Hello there
Dialogue: 0,0:00:05.50,0:00:07.50,Default,,0,0,0,,{\\i1}General Kenobi{\\i0}`,
    sampleOptions: { ...initialValues, amount: '1500' }
  },
  {
    title: 'Fix Drifting Subtitles with Two-Point Sync',
    description:
      'The subtitles start in sync but drift further out of sync as the video plays. The first line should appear at 00:00:10,000 (already correct) and the last line at 00:10:06,000 instead of 00:10:00,000. Every timestamp is stretched linearly to fit these two points.',
    sampleText: `1
00:00:10,000 --> 00:00:12,000
First line

2
00:10:00,000 --> 00:10:02,000
Last line`,
    sampleResult: `1
00:00:10,000 --> 00:00:12,020
First line

2
00:10:06,000 --> 00:10:08,020
Last line`,
    sampleOptions: {
      ...initialValues,
      mode: 'twoPoint',
      firstOriginal: '00:00:10,000',
      firstCorrect: '00:00:10,000',
      lastOriginal: '00:10:00,000',
      lastCorrect: '00:10:06,000'
    }
  }
];

function detectExtension(input: string): 'vtt' | 'ass' | 'srt' {
  if (input.trimStart().startsWith('WEBVTT')) return 'vtt';
  if (/^\s*\[(Script Info|Events)\]/im.test(input) || /^Dialogue:/m.test(input))
    return 'ass';
  return 'srt';
}

export default function SyncSubtitles({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('video');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (values: InitialValuesType, input: string) => {
    if (values.mode === 'twoPoint') {
      const times = [
        values.firstOriginal,
        values.firstCorrect,
        values.lastOriginal,
        values.lastCorrect
      ].map(parseTime);
      if (times.some((time) => time === null)) {
        setResult('');
        return;
      }
      const [fo, fc, lo, lc] = times as number[];
      setResult(twoPointSync(input, fo, fc, lo, lc) ?? '');
      return;
    }

    const amount = parseFloat(values.amount.replace(',', '.'));
    setResult(Number.isFinite(amount) ? shiftSubtitles(input, amount) : input);
  };

  const timeField = (
    values: InitialValuesType,
    updateField: <K extends keyof InitialValuesType>(
      field: K,
      value: InitialValuesType[K]
    ) => void,
    field: 'firstOriginal' | 'firstCorrect' | 'lastOriginal' | 'lastCorrect',
    label: string
  ) => (
    <TextFieldWithDesc
      value={values[field]}
      onOwnChange={(val) => updateField(field, val)}
      placeholder="00:00:00,000"
      error={values[field] !== '' && parseTime(values[field]) === null}
      description={label}
    />
  );

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('syncSubtitles.mode'),
      component: (
        <SelectWithDesc
          selected={values.mode}
          onChange={(val) => updateField('mode', val)}
          options={[
            { label: t('syncSubtitles.modeShift'), value: 'shift' },
            {
              label: t('syncSubtitles.modeTwoPoint'),
              value: 'twoPoint'
            }
          ]}
          description={t('syncSubtitles.modeDescription')}
        />
      )
    },
    ...(values.mode === 'shift'
      ? [
          {
            title: t('syncSubtitles.shiftAmount'),
            component: (
              <Box>
                <TextFieldWithDesc
                  value={values.amount}
                  onOwnChange={(val) => updateField('amount', val)}
                  type="number"
                  inputProps={{ step: 'any' }}
                />
                <Typography fontSize={12} sx={{ whiteSpace: 'pre-line' }}>
                  {t('syncSubtitles.amountDescription')}
                </Typography>
              </Box>
            )
          }
        ]
      : [
          {
            title: t('syncSubtitles.firstPoint'),
            component: (
              <Box>
                {timeField(
                  values,
                  updateField,
                  'firstOriginal',
                  t('syncSubtitles.firstOriginal')
                )}
                {timeField(
                  values,
                  updateField,
                  'firstCorrect',
                  t('syncSubtitles.firstCorrect')
                )}
              </Box>
            )
          },
          {
            title: t('syncSubtitles.lastPoint'),
            component: (
              <Box>
                {timeField(
                  values,
                  updateField,
                  'lastOriginal',
                  t('syncSubtitles.lastOriginal')
                )}
                {timeField(
                  values,
                  updateField,
                  'lastCorrect',
                  t('syncSubtitles.lastCorrect')
                )}
              </Box>
            )
          }
        ])
  ];

  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={
        <ToolTextInput
          value={input}
          onChange={setInput}
          title={t('syncSubtitles.inputTitle')}
          placeholder={t('syncSubtitles.placeholder')}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('syncSubtitles.resultTitle')}
          value={result}
          extension={detectExtension(input)}
          keepSpecialCharacters
        />
      }
      initialValues={initialValues}
      getGroups={getGroups}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('syncSubtitles.toolInfo.title', { title }),
        description: longDescription
      }}
      exampleCards={exampleCards}
    />
  );
}
