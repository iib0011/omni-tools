import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import { useState } from 'react';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { CardExampleType } from '@components/examples/ToolExamples';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { UnixDateConverter } from './service';
import { useTranslation } from 'react-i18next';
import InitialValuesType from './types';
import SimpleRadio from '@components/options/SimpleRadio';

const initialValues: InitialValuesType = {
  mode: 'unix-to-date',
  withLabel: true,
  useLocalTime: false
};

const getExampleCards = (
  t: TFunction<'time'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('convertUnixToDate.examples.1.title'),
    description: t('convertUnixToDate.examples.1.description'),
    sampleText: `0
1721287227
2147483647`,
    sampleResult:
      '1970-01-01 00:00:00.000 UTC\n2024-07-18 07:20:27.000 UTC\n2038-01-19 03:14:07.000 UTC',
    sampleOptions: {
      mode: 'unix-to-date',
      withLabel: true,
      useLocalTime: false
    }
  },
  {
    title: t('convertUnixToDate.examples.2.title'),
    description: t('convertUnixToDate.examples.2.description'),
    sampleText: `1234567890
1672531199`,
    sampleResult: '2009-02-13 23:31:30.000\n2022-12-31 23:59:59.000',
    sampleOptions: {
      mode: 'unix-to-date',
      withLabel: false,
      useLocalTime: false
    }
  },
  {
    title: t('convertUnixToDate.examples.3.title'),
    description: t('convertUnixToDate.examples.3.description'),
    sampleText: `1990-03-17 14:23:00
2012-12-21 00:00:00`,
    sampleResult: '637683780\n1356048000',
    sampleOptions: {
      mode: 'date-to-unix',
      withLabel: true,
      useLocalTime: false
    }
  },
  {
    title: t('convertUnixToDate.examples.4.title'),
    description: t('convertUnixToDate.examples.4.description'),
    sampleText: `1985-06-15 12:00:00 +00:00
2025-04-04 10:00:00 +08:00`,
    sampleResult: `487684800
1743732000`,
    sampleOptions: {
      mode: 'date-to-unix',
      withLabel: true,
      useLocalTime: false
    }
  }
];

export default function ConvertUnixToDate({ title }: ToolComponentProps) {
  const { t } = useTranslation('time');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (values: InitialValuesType, input: string) => {
    setResult(UnixDateConverter(input, values));
  };

  const getGroups: GetGroupsType<InitialValuesType> | null = ({
    values,
    updateField
  }) => [
    {
      title: t('convertUnixToDate.optionsTitle'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('mode', 'unix-to-date')}
            checked={values.mode === 'unix-to-date'}
            title={t('convertUnixToDate.unix-to-date')}
          />
          <SimpleRadio
            onClick={() => updateField('mode', 'date-to-unix')}
            checked={values.mode === 'date-to-unix'}
            title={t('convertUnixToDate.date-to-unix')}
          />
        </Box>
      )
    },
    {
      title: t('convertUnixToDate.tzOptions'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('useLocalTime', true)}
            checked={values.useLocalTime === true}
            title={t('convertUnixToDate.useLocalTime')}
          />
          <SimpleRadio
            onClick={() => updateField('useLocalTime', false)}
            checked={values.useLocalTime === false}
            title={t('convertUnixToDate.useUTC')}
          />

          {/* Only Show Add UTC Suffix Option on Convert Unix to Date and utc mode selected */}
          {values.mode === 'unix-to-date' && !values.useLocalTime && (
            <CheckboxWithDesc
              onChange={(val) => updateField('withLabel', val)}
              checked={values.withLabel}
              title={t('convertUnixToDate.addUtcLabel')}
              description={t('convertUnixToDate.addUtcLabelDescription')}
            />
          )}
        </Box>
      )
    }
  ];
  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={<ToolTextInput value={input} onChange={setInput} />}
      resultComponent={<ToolTextResult value={result} />}
      initialValues={initialValues}
      exampleCards={getExampleCards(t)}
      getGroups={getGroups}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('convertUnixToDate.toolInfo.title'),
        description: t('convertUnixToDate.toolInfo.description')
      }}
    />
  );
}
