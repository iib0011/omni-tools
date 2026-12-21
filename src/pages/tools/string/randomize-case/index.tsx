import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { randomizeCase } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import ToolContent from '@components/ToolContent';

const initialValues = {};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<typeof initialValues>[] => [
  {
    title: t('randomizeCase.examples.1.title'),
    description: t('randomizeCase.examples.1.description'),
    sampleText: t('randomizeCase.examples.1.sampleText'),
    sampleResult: t('randomizeCase.examples.1.sampleResult'),
    sampleOptions: {}
  },
  {
    title: t('randomizeCase.examples.2.title'),
    description: t('randomizeCase.examples.2.description'),
    sampleText:
      'function calculateTotal(price, quantity) { return price * quantity; }',
    sampleResult:
      'FuNcTIon cAlCuLAtEtOtaL(pRicE, qUaNTiTy) { rETuRn PrICe * QuAnTiTY; }',
    sampleOptions: {}
  },
  {
    title: t('randomizeCase.examples.3.title'),
    description: t('randomizeCase.examples.3.description'),
    sampleText: t('randomizeCase.examples.3.sampleText'),
    sampleResult: t('randomizeCase.examples.3.sampleResult'),
    sampleOptions: {}
  }
];

export default function RandomizeCase({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const computeExternal = (
    _optionsValues: typeof initialValues,
    input: string
  ) => {
    setResult(randomizeCase(input));
  };

  return (
    <ToolContent
      title={title}
      initialValues={initialValues}
      getGroups={null}
      compute={computeExternal}
      input={input}
      setInput={setInput}
      inputComponent={<ToolTextInput value={input} onChange={setInput} />}
      resultComponent={
        <ToolTextResult
          title={t('randomizeCase.controls.resultTitle')}
          value={result}
        />
      }
      exampleCards={getExampleCards(t)}
    />
  );
}
