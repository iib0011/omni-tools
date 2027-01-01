import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { CardExampleType } from '@components/examples/ToolExamples';
import { useTranslation } from 'react-i18next';
import { main } from './service';

const initialValues = {};

type InitialValuesType = typeof initialValues;

const getExampleCards = (
  t: TFunction<'time'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('crontabGuru.examples.1.title'),
    description: t('crontabGuru.examples.1.description'),
    sampleText: '35 16 * * 0-5',
    sampleResult: main('35 16 * * 0-5'),
    sampleOptions: {}
  },
  {
    title: t('crontabGuru.examples.2.title'),
    description: t('crontabGuru.examples.2.description'),
    sampleText: '* * * * *',
    sampleResult: main('* * * * *'),
    sampleOptions: {}
  },
  {
    title: t('crontabGuru.examples.3.title'),
    description: t('crontabGuru.examples.3.description'),
    sampleText: '*/5 * * * *',
    sampleResult: main('*/5 * * * *'),
    sampleOptions: {}
  },
  {
    title: t('crontabGuru.examples.4.title'),
    description: t('crontabGuru.examples.4.description'),
    sampleText: '0 12 1 * *',
    sampleResult: main('0 12 1 * *'),
    sampleOptions: {}
  }
];

export default function CrontabGuru({
  title,
  longDescription
}: ToolComponentProps) {
  const { t, i18n } = useTranslation(['time', 'translation']);
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (values: InitialValuesType, input: string) => {
    setResult(
      main(input, (expression) =>
        t('crontabGuru.invalidExpression', { expression })
      )
    );
  };

  return (
    <ToolContent
      key={i18n.language}
      title={title}
      input={input}
      inputComponent={
        <ToolTextInput
          value={input}
          onChange={setInput}
          placeholder={t('crontabGuru.placeholder')}
        />
      }
      resultComponent={<ToolTextResult value={result} />}
      initialValues={initialValues}
      exampleCards={getExampleCards(t)}
      getGroups={null}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('translation:toolInfo.whatIs', { title }),
        description: longDescription
      }}
    />
  );
}
