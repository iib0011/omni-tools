import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { CardExampleType } from '@components/examples/ToolExamples';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { convertDaysToHours } from './service';
import { useTranslation } from 'react-i18next';

const initialValues = {
  hoursFlag: false
};
type InitialValuesType = typeof initialValues;
const getExampleCards = (
  t: TFunction<'time'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('convertDaysToHours.examples.1.title'),
    description: t('convertDaysToHours.examples.1.description'),
    sampleText: t('convertDaysToHours.examples.1.sampleText'),
    sampleResult: t('convertDaysToHours.examples.1.sampleResult'),
    sampleOptions: { hoursFlag: true }
  },
  {
    title: t('convertDaysToHours.examples.2.title'),
    description: t('convertDaysToHours.examples.2.description'),
    sampleText: t('convertDaysToHours.examples.2.sampleText'),
    sampleResult: `4.8
36
606
239.976
8409.624`,
    sampleOptions: { hoursFlag: false }
  },
  {
    title: t('convertDaysToHours.examples.3.title'),
    description: t('convertDaysToHours.examples.3.description'),
    sampleText: t('convertDaysToHours.examples.3.sampleText'),
    sampleResult: t('convertDaysToHours.examples.3.sampleResult'),
    sampleOptions: { hoursFlag: true }
  }
];

export default function ConvertDaysToHours({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('time');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: typeof initialValues, input: string) => {
    setResult(
      convertDaysToHours(
        input,
        optionsValues.hoursFlag,
        t('convertDaysToHours.hourUnit')
      )
    );
  };

  const getGroups: GetGroupsType<InitialValuesType> | null = ({
    values,
    updateField
  }) => [
    {
      title: t('convertDaysToHours.hoursName'),
      component: (
        <Box>
          <CheckboxWithDesc
            onChange={(val) => updateField('hoursFlag', val)}
            checked={values.hoursFlag}
            title={t('convertDaysToHours.addHoursName')}
            description={t('convertDaysToHours.addHoursNameDescription')}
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
        title: t('convertDaysToHours.toolInfo.title'),
        description: t('convertDaysToHours.toolInfo.description')
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
