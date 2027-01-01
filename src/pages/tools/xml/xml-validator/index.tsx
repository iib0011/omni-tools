import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { CardExampleType } from '@components/examples/ToolExamples';
import { validateXml } from './service';
import { InitialValuesType } from './types';
import { useTranslation } from 'react-i18next';

const initialValues: InitialValuesType = {};

const getExampleCards = (
  t: TFunction<'xml'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('xmlValidator.examples.1.title'),
    description: t('xmlValidator.examples.1.description'),
    sampleText: '<root><item>1</item><item>2</item></root>',
    sampleResult: t('xmlValidator.examples.1.sampleResult'),
    sampleOptions: {}
  },
  {
    title: t('xmlValidator.examples.2.title'),
    description: t('xmlValidator.examples.2.description'),
    sampleText: '<root><item>1</item><item>2</root>',
    sampleResult: t('xmlValidator.examples.2.sampleResult'),
    sampleOptions: {}
  }
];

export default function XmlValidator({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('xml');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (_values: InitialValuesType, input: string) => {
    setResult(validateXml(input, {}, t));
  };

  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={
        <ToolTextInput
          value={input}
          onChange={setInput}
          placeholder={t('xmlValidator.placeholder')}
        />
      }
      resultComponent={<ToolTextResult value={result} extension="txt" />}
      initialValues={initialValues}
      exampleCards={getExampleCards(t)}
      getGroups={null}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('xmlValidator.toolInfo.title'),
        description: t('xmlValidator.toolInfo.description')
      }}
    />
  );
}
