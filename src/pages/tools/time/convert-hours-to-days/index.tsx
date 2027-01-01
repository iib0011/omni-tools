import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { CardExampleType } from '@components/examples/ToolExamples';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import { convertHoursToDays } from './service';

const initialValues = {
  daysFlag: false,
  accuracy: '1'
};
type InitialValuesType = typeof initialValues;
const getExampleCards = (
  t: TFunction<'time'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('convertHoursToDays.examples.1.title'),
    description: t('convertHoursToDays.examples.1.description'),
    sampleText: t('convertHoursToDays.examples.1.sampleText'),
    sampleResult: t('convertHoursToDays.examples.1.sampleResult'),
    sampleOptions: { daysFlag: true, accuracy: '2' }
  },
  {
    title: t('convertHoursToDays.examples.2.title'),
    description: t('convertHoursToDays.examples.2.description'),
    sampleText: t('convertHoursToDays.examples.2.sampleText'),
    sampleResult: t('convertHoursToDays.examples.2.sampleResult'),
    sampleOptions: { daysFlag: true, accuracy: '4' }
  },
  {
    title: t('convertHoursToDays.examples.3.title'),
    description: t('convertHoursToDays.examples.3.description'),
    sampleText: `0.5
0.01
0.99`,
    sampleResult: `0.02083333
0.00041667
0.04125`,
    sampleOptions: { daysFlag: false, accuracy: '8' }
  }
];

export default function ConvertHoursToDays({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation(['time', 'translation']);

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: typeof initialValues, input: string) => {
    setResult(
      convertHoursToDays(
        input,
        optionsValues.accuracy,
        optionsValues.daysFlag,
        t('convertHoursToDays.dayUnit')
      )
    );
  };

  const getGroups: GetGroupsType<InitialValuesType> | null = ({
    values,
    updateField
  }) => [
    {
      title: t('convertHoursToDays.options.accuracy'),
      component: (
        <Box>
          <TextFieldWithDesc
            description={t('convertHoursToDays.options.accuracyDesc')}
            value={values.accuracy}
            onOwnChange={(val) => updateField('accuracy', val)}
            type={'text'}
          />
        </Box>
      )
    },
    {
      title: t('convertHoursToDays.options.postfix'),
      component: (
        <Box>
          <CheckboxWithDesc
            onChange={(val) => updateField('daysFlag', val)}
            checked={values.daysFlag}
            title={t('convertHoursToDays.options.postfixTitle')}
            description={t('convertHoursToDays.options.postfixDesc')}
          />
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
      getGroups={getGroups}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('translation:toolInfo.whatIs', { title }),
        description: longDescription
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
