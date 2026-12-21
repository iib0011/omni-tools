import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { createPalindromeList } from './service';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import ToolContent from '@components/ToolContent';

const initialValues = {
  lastChar: true,
  multiLine: false
};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<typeof initialValues>[] => [
  {
    title: t('createPalindrome.examples.1.title'),
    description: t('createPalindrome.examples.1.description'),
    sampleText: t('createPalindrome.examples.1.sampleText'),
    sampleResult: t('createPalindrome.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues,
      lastChar: true
    }
  },
  {
    title: t('createPalindrome.examples.2.title'),
    description: t('createPalindrome.examples.2.description'),
    sampleText: t('createPalindrome.examples.2.sampleText'),
    sampleResult: t('createPalindrome.examples.2.sampleResult'),
    sampleOptions: {
      ...initialValues,
      lastChar: false
    }
  },
  {
    title: t('createPalindrome.examples.3.title'),
    description: t('createPalindrome.examples.3.description'),
    sampleText: t('createPalindrome.examples.3.sampleText'),
    sampleResult: t('createPalindrome.examples.3.sampleResult'),
    sampleOptions: {
      ...initialValues,
      lastChar: true,
      multiLine: true
    }
  }
];

export default function CreatePalindrome({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('string');

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const computeExternal = (
    optionsValues: typeof initialValues,
    input: string
  ) => {
    const { lastChar, multiLine } = optionsValues;
    setResult(createPalindromeList(input, lastChar, multiLine));
  };

  const getGroups: GetGroupsType<typeof initialValues> = ({
    values,
    updateField
  }) => [
    {
      title: t('createPalindrome.controls.palindromeOptions'),
      component: [
        <CheckboxWithDesc
          key="lastChar"
          checked={values.lastChar}
          title={t('createPalindrome.controls.includeLast')}
          description={t('createPalindrome.controls.includeLastDescription')}
          onChange={(val) => updateField('lastChar', val)}
        />,
        <CheckboxWithDesc
          key="multiLine"
          checked={values.multiLine}
          title={t('createPalindrome.controls.multiLine')}
          description={t('createPalindrome.controls.multiLineDescription')}
          onChange={(val) => updateField('multiLine', val)}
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
          title={t('createPalindrome.controls.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('createPalindrome.controls.resultTitle')}
          value={result}
        />
      }
      toolInfo={{
        title: t('createPalindrome.controls.infoTitle'),
        description: longDescription
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
