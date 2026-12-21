import type { TFunction } from 'i18next';
import React, { useState } from 'react';

import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import ToolContent from '@components/ToolContent';
import { GetGroupsType } from '@components/options/ToolOptions';
import { mergeText } from './service';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';

const initialValues = {
  joinCharacter: '',
  deleteBlank: true,
  deleteTrailing: true
};
type InitialValuesType = typeof initialValues;
const blankTrailingOptions = ['deleteBlank', 'deleteTrailing'] as const;
const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('join.examples.1.title'),
    description: t('join.examples.1.description'),
    sampleText: t('join.examples.1.sampleText'),
    sampleResult: t('join.examples.1.sampleResult'),
    sampleOptions: {
      joinCharacter: t('join.examples.1.joinCharacter'),
      deleteBlank: true,
      deleteTrailing: true
    }
  },
  {
    title: t('join.examples.2.title'),
    description: t('join.examples.2.description'),
    sampleText: t('join.examples.2.sampleText'),
    sampleResult: t('join.examples.2.sampleResult'),
    sampleOptions: {
      joinCharacter: ',',
      deleteBlank: false,
      deleteTrailing: false
    }
  },
  {
    title: t('join.examples.3.title'),
    description: t('join.examples.3.description'),
    sampleText: t('join.examples.3.sampleText'),
    sampleResult: t('join.examples.3.sampleResult'),
    sampleOptions: {
      joinCharacter: '',
      deleteBlank: false,
      deleteTrailing: false
    }
  }
];

export default function JoinText({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const compute = (optionsValues: InitialValuesType, input: any) => {
    const { joinCharacter, deleteBlank, deleteTrailing } = optionsValues;
    setResult(mergeText(input, deleteBlank, deleteTrailing, joinCharacter));
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('join.textMergedOptions'),
      component: (
        <TextFieldWithDesc
          placeholder={t('join.joinCharacterPlaceholder')}
          value={values['joinCharacter']}
          onOwnChange={(value) => updateField('joinCharacter', value)}
          description={t('join.joinCharacterDescription')}
        />
      )
    },
    {
      title: t('join.blankLinesAndTrailingSpaces'),
      component: blankTrailingOptions.map((option) => (
        <CheckboxWithDesc
          key={option}
          title={t(`join.${option}Title`)}
          checked={!!values[option]}
          onChange={(value) => updateField(option, value)}
          description={t(`join.${option}Description`)}
        />
      ))
    }
  ];
  return (
    <ToolContent
      title={title}
      initialValues={initialValues}
      compute={compute}
      input={input}
      setInput={setInput}
      inputComponent={
        <ToolTextInput
          title={t('join.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('join.resultTitle')} value={result} />
      }
      getGroups={getGroups}
      toolInfo={{
        title: t('join.toolInfo.title'),
        description: t('join.toolInfo.description')
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
