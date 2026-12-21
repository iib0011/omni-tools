import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { rot13 } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';

type InitialValuesType = Record<string, never>;

const initialValues: InitialValuesType = {};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('rot13.examples.1.title'),
    description: t('rot13.examples.1.description'),
    sampleText: t('rot13.examples.1.sampleText'),
    sampleResult: t('rot13.examples.1.sampleResult'),
    sampleOptions: {}
  },
  {
    title: t('rot13.examples.2.title'),
    description: t('rot13.examples.2.description'),
    sampleText: t('rot13.examples.2.sampleText'),
    sampleResult: t('rot13.examples.2.sampleResult'),
    sampleOptions: {}
  }
];

export default function Rot13({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (_: InitialValuesType, input: string) => {
    if (input) setResult(rot13(input));
  };

  return (
    <ToolContent
      title={title}
      inputComponent={
        <ToolTextInput
          title={t('rot13.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('rot13.resultTitle')} value={result} />
      }
      initialValues={initialValues}
      getGroups={null}
      toolInfo={{
        title: t('rot13.toolInfo.title'),
        description: t('rot13.toolInfo.description')
      }}
      exampleCards={getExampleCards(t)}
      input={input}
      setInput={setInput}
      compute={compute}
    />
  );
}
