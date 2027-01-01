import type { TFunction } from 'i18next';
import { useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { decodeString } from './service';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolContent from '@components/ToolContent';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';

const initialValues = {};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<typeof initialValues>[] => [
  {
    title: t('urlDecode.examples.1.title'),
    description: t('urlDecode.examples.1.description'),
    sampleText: 'https%3A%2F%2Fomnitools.app%2F',
    sampleResult: 'https://omnitools.app/',
    sampleOptions: initialValues
  },
  {
    title: t('urlDecode.examples.2.title'),
    description: t('urlDecode.examples.2.description'),
    sampleText: t('urlDecode.examples.2.sampleText'),
    sampleResult: t('urlDecode.examples.2.sampleResult'),
    sampleOptions: initialValues
  }
];

export default function DecodeString({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  function compute(_initialValues: typeof initialValues, input: string) {
    setResult(decodeString(input));
  }

  return (
    <ToolContent
      title={title}
      initialValues={initialValues}
      getGroups={null}
      compute={compute}
      input={input}
      setInput={setInput}
      inputComponent={
        <ToolTextInput
          title={t('urlDecode.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('urlDecode.resultTitle')} value={result} />
      }
      toolInfo={{
        title: t('urlDecode.toolInfo.title', { title }),
        description: longDescription
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
