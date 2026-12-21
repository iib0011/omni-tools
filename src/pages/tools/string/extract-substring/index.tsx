import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { extractSubstring } from './service';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import ToolContent from '@components/ToolContent';

const initialValues = {
  start: '1',
  length: '5',
  multiLine: false,
  reverse: false
};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<typeof initialValues>[] => [
  {
    title: t('extractSubstring.examples.1.title'),
    description: t('extractSubstring.examples.1.description'),
    sampleText: t('extractSubstring.examples.1.sampleText'),
    sampleResult: t('extractSubstring.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues,
      start: '1',
      length: '5'
    }
  },
  {
    title: t('extractSubstring.examples.2.title'),
    description: t('extractSubstring.examples.2.description'),
    sampleText: t('extractSubstring.examples.2.sampleText'),
    sampleResult: t('extractSubstring.examples.2.sampleResult'),
    sampleOptions: {
      ...initialValues,
      start: '11',
      length: '10'
    }
  },
  {
    title: t('extractSubstring.examples.3.title'),
    description: t('extractSubstring.examples.3.description'),
    sampleText: t('extractSubstring.examples.3.sampleText'),
    sampleResult: t('extractSubstring.examples.3.sampleResult'),
    sampleOptions: {
      ...initialValues,
      start: '1',
      length: '3',
      multiLine: true,
      reverse: true
    }
  }
];

export default function ExtractSubstring({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const computeExternal = (
    optionsValues: typeof initialValues,
    input: string
  ) => {
    const { start, length, multiLine, reverse } = optionsValues;
    try {
      setResult(
        extractSubstring(
          input,
          parseInt(start, 10),
          parseInt(length, 10),
          multiLine,
          reverse
        )
      );
    } catch (error) {
      if (error instanceof Error) {
        setResult(t('common.error', { message: error.message }));
      } else {
        setResult(t('common.unknown'));
      }
    }
  };

  const getGroups: GetGroupsType<typeof initialValues> = ({
    values,
    updateField
  }) => [
    {
      title: t('extractSubstring.controls.extractionOptions'),
      component: [
        <TextFieldWithDesc
          key="start"
          value={values.start}
          onOwnChange={(value) => updateField('start', value)}
          description={t('extractSubstring.controls.startPosition')}
          type="number"
        />,
        <TextFieldWithDesc
          key="length"
          value={values.length}
          onOwnChange={(value) => updateField('length', value)}
          description={t('extractSubstring.controls.length')}
          type="number"
        />,
        <CheckboxWithDesc
          key="multiLine"
          checked={values.multiLine}
          title={t('extractSubstring.controls.multiLine')}
          description={t('extractSubstring.controls.multiLineDescription')}
          onChange={(val) => updateField('multiLine', val)}
        />,
        <CheckboxWithDesc
          key="reverse"
          checked={values.reverse}
          title={t('extractSubstring.controls.reverse')}
          description={t('extractSubstring.controls.reverseDescription')}
          onChange={(val) => updateField('reverse', val)}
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
          title={t('extractSubstring.controls.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('extractSubstring.controls.resultTitle')}
          value={result}
        />
      }
      exampleCards={getExampleCards(t)}
    />
  );
}
