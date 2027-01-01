import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import ToolContent from '@components/ToolContent';
import ToolCodeInput from '@components/input/ToolCodeInput';
import ToolTextResult from '@components/result/ToolTextResult';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { escapeJson } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { GetGroupsType } from '@components/options/ToolOptions';

const initialValues = {
  wrapInQuotesFlag: false
};

type InitialValuesType = typeof initialValues;

const getExampleCards = (
  t: TFunction<'json'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('escapeJson.examples.1.title'),
    description: t('escapeJson.examples.1.description'),
    sampleText: t('escapeJson.examples.1.sampleText'),
    sampleResult: t('escapeJson.examples.1.sampleResult'),
    sampleOptions: {
      wrapInQuotesFlag: false
    }
  },
  {
    title: t('escapeJson.examples.2.title'),
    description: t('escapeJson.examples.2.description'),
    sampleText: t('escapeJson.examples.2.sampleText'),
    sampleResult: t('escapeJson.examples.2.sampleResult'),
    sampleOptions: {
      wrapInQuotesFlag: true
    }
  },
  {
    title: t('escapeJson.examples.3.title'),
    description: t('escapeJson.examples.3.description'),
    sampleText: `[1, 2, 3]`,
    sampleResult: `[1, 2, 3]`,
    sampleOptions: {
      wrapInQuotesFlag: false
    }
  }
];

export default function EscapeJsonTool({ title }: ToolComponentProps) {
  const { t } = useTranslation('json');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (options: InitialValuesType, input: string) => {
    setResult(escapeJson(input, options.wrapInQuotesFlag));
  };

  const getGroups: GetGroupsType<InitialValuesType> | null = ({
    values,
    updateField
  }) => [
    {
      title: t('escapeJson.wrapOutputTitle'),
      component: (
        <Box>
          <CheckboxWithDesc
            onChange={(val) => updateField('wrapInQuotesFlag', val)}
            checked={values.wrapInQuotesFlag}
            title={t('escapeJson.wrapOutputTitle')}
            description={t('escapeJson.wrapOutputDescription')}
          />
        </Box>
      )
    }
  ];

  return (
    <ToolContent
      title={title}
      inputComponent={
        <ToolCodeInput
          title={t('escapeJson.inputTitle')}
          value={input}
          onChange={setInput}
          language="json"
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('escapeJson.resultTitle')}
          value={result}
          keepSpecialCharacters
          extension="txt"
        />
      }
      initialValues={initialValues}
      getGroups={getGroups}
      toolInfo={{
        title: t('escapeJson.title'),
        description: t('escapeJson.longDescription')
      }}
      exampleCards={getExampleCards(t)}
      input={input}
      setInput={setInput}
      compute={compute}
    />
  );
}
