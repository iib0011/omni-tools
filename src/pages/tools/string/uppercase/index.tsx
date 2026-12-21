import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { UppercaseInput } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import ToolContent from '@components/ToolContent';
import { useTranslation } from 'react-i18next';

const initialValues = {};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<typeof initialValues>[] => [
  {
    title: t('uppercase.examples.1.title'),
    description: t('uppercase.examples.1.description'),
    sampleText: t('uppercase.examples.1.sampleText'),
    sampleResult: t('uppercase.examples.1.sampleResult'),
    sampleOptions: {}
  },
  {
    title: t('uppercase.examples.2.title'),
    description: t('uppercase.examples.2.description'),
    sampleText: 'function example() { return "hello world"; }',
    sampleResult: 'FUNCTION EXAMPLE() { RETURN "HELLO WORLD"; }',
    sampleOptions: {}
  },
  {
    title: t('uppercase.examples.3.title'),
    description: t('uppercase.examples.3.description'),
    sampleText: t('uppercase.examples.3.sampleText'),
    sampleResult: t('uppercase.examples.3.sampleResult'),
    sampleOptions: {}
  }
];

export default function Uppercase({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const computeExternal = (
    _optionsValues: typeof initialValues,
    input: string
  ) => {
    setResult(UppercaseInput(input));
  };

  return (
    <ToolContent
      title={title}
      initialValues={initialValues}
      getGroups={null}
      compute={computeExternal}
      input={input}
      setInput={setInput}
      inputComponent={
        <ToolTextInput
          title={t('uppercase.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('uppercase.resultTitle')} value={result} />
      }
      exampleCards={getExampleCards(t)}
    />
  );
}
