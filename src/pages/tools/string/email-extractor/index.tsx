import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { extractEmails } from './service';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import ToolContent from '@components/ToolContent';
import { useTranslation } from 'react-i18next';

const initialValues = {
  unique: true
};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<typeof initialValues>[] => [
  {
    title: t('emailExtractor.examples.1.title'),
    description: t('emailExtractor.examples.1.description'),
    sampleText: t('emailExtractor.examples.1.sampleText'),
    sampleResult: t('emailExtractor.examples.1.sampleResult'),
    sampleOptions: { ...initialValues }
  },
  {
    title: t('emailExtractor.examples.2.title'),
    description: t('emailExtractor.examples.2.description'),
    sampleText: 'admin@test.com, admin@test.com, user@test.com',
    sampleResult: 'admin@test.com\nuser@test.com',
    sampleOptions: { ...initialValues }
  }
];

export default function EmailExtractor({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const computeExternal = (
    optionsValues: typeof initialValues,
    input: string
  ) => {
    const { unique } = optionsValues;
    setResult(extractEmails(input, unique));
  };

  const getGroups: GetGroupsType<typeof initialValues> = ({
    values,
    updateField
  }) => [
    {
      title: t('emailExtractor.options.title'),
      component: [
        <CheckboxWithDesc
          key="unique"
          checked={values.unique}
          title={t('emailExtractor.options.uniqueTitle')}
          description={t('emailExtractor.options.uniqueDesc')}
          onChange={(val) => updateField('unique', val)}
        />
      ]
    }
  ];

  return (
    <ToolContent
      title={title}
      initialValues={initialValues}
      getGroups={getGroups}
      compute={computeExternal}
      input={input}
      setInput={setInput}
      inputComponent={
        <ToolTextInput
          title={t('emailExtractor.controls.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('emailExtractor.controls.resultTitle')}
          value={result}
        />
      }
      exampleCards={getExampleCards(t)}
    />
  );
}
