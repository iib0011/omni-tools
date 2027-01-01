import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { GetGroupsType } from '@components/options/ToolOptions';
import { CardExampleType } from '@components/examples/ToolExamples';
import { slugGenerator } from './service';
import { InitialValuesType } from './types';
import { useTranslation } from 'react-i18next';

const initialValues: InitialValuesType = {
  caseSensitive: false
};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('slugGenerator.examples.1.title'),
    description: t('slugGenerator.examples.1.description'),
    sampleText: t('slugGenerator.examples.1.sampleText'),
    sampleResult: t('slugGenerator.examples.1.sampleResult'),
    sampleOptions: {
      caseSensitive: false
    }
  },
  {
    title: t('slugGenerator.examples.2.title'),
    description: t('slugGenerator.examples.2.description'),
    sampleText: t('slugGenerator.examples.2.sampleText'),
    sampleResult: t('slugGenerator.examples.2.sampleResult'),
    sampleOptions: {
      caseSensitive: true
    }
  },
  {
    title: t('slugGenerator.examples.3.title'),
    description: t('slugGenerator.examples.3.description'),
    sampleText: t('slugGenerator.examples.3.sampleText'),
    sampleResult: t('slugGenerator.examples.3.sampleResult'),
    sampleOptions: {
      caseSensitive: true
    }
  }
];
export default function SlugGenerator({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation(['string', 'translation']);
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (values: InitialValuesType, input: string) => {
    setResult(slugGenerator(input, values));
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('slugGenerator.options.title'),
      component: [
        <CheckboxWithDesc
          key="case"
          checked={values.caseSensitive}
          title={t('slugGenerator.options.caseLabel')}
          description={t('slugGenerator.options.caseDescription')}
          onChange={(val) => updateField('caseSensitive', val)}
        />
      ]
    }
  ];
  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={
        <ToolTextInput
          value={input}
          onChange={setInput}
          title={t('slugGenerator.inputTitle')}
        />
      }
      resultComponent={
        <ToolTextResult value={result} title={t('slugGenerator.resultTitle')} />
      }
      initialValues={initialValues}
      exampleCards={getExampleCards(t)}
      getGroups={getGroups}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('translation:toolInfo.whatIs', { title }),
        description: longDescription
      }}
    />
  );
}
