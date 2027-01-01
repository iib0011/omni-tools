import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolCodeInput from '@components/input/ToolCodeInput';
import ToolCodeResult from '@components/result/ToolCodeResult';
import { minifyJson } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';
import { JsonFormat } from '@utils/json';

type InitialValuesType = Record<string, never>;

const initialValues: InitialValuesType = {};

const getExampleCards = (
  t: TFunction<'json'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('minify.examples.1.title'),
    description: t('minify.examples.1.description'),
    sampleText: t('minify.examples.1.sampleText'),
    sampleResult: t('minify.examples.1.sampleResult'),
    sampleOptions: {}
  },
  {
    title: t('minify.examples.2.title'),
    description: t('minify.examples.2.description'),
    sampleText: t('minify.examples.2.sampleText'),
    sampleResult: t('minify.examples.2.sampleResult'),
    sampleOptions: {}
  }
];

export default function MinifyJson({ title }: ToolComponentProps) {
  const { t } = useTranslation('json');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [format, setFormat] = useState<JsonFormat>('json');

  const compute = (_: InitialValuesType, input: string) => {
    if (input) {
      try {
        const { result, format } = minifyJson(input);
        setResult(result);
        setFormat(format);
      } catch (error) {
        setResult(
          ` ${error instanceof Error ? error.message : 'Invalid JSON format'}`
        );
      }
    }
  };

  return (
    <ToolContent
      title={title}
      inputComponent={
        <ToolCodeInput
          title={t('minify.inputTitle')}
          value={input}
          onChange={setInput}
          language={format}
        />
      }
      resultComponent={
        <ToolCodeResult
          title={t('minify.resultTitle')}
          value={result}
          language={format}
        />
      }
      initialValues={initialValues}
      getGroups={null}
      toolInfo={{
        title: t('minify.toolInfo.title'),
        description: t('minify.toolInfo.description')
      }}
      exampleCards={getExampleCards(t)}
      input={input}
      setInput={setInput}
      compute={compute}
    />
  );
}
