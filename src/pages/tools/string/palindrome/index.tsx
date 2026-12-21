import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import React, { useState, useRef } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import ToolOptions, { GetGroupsType } from '@components/options/ToolOptions';
import { palindromeList, SplitOperatorType } from './service';
import RadioWithTextField from '@components/options/RadioWithTextField';
import ToolInputAndResult from '@components/ToolInputAndResult';
import ToolExamples, {
  CardExampleType
} from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { FormikProps } from 'formik';
import ToolContent from '@components/ToolContent';

const initialValues = {
  splitOperatorType: 'symbol' as SplitOperatorType,
  symbolValue: ' ',
  regexValue: '\\s+'
};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<typeof initialValues>[] => [
  {
    title: t('palindrome.examples.1.title'),
    description: t('palindrome.examples.1.description'),
    sampleText: t('palindrome.examples.1.sampleText'),
    sampleResult: 'true true false true',
    sampleOptions: {
      ...initialValues,
      symbolValue: ' '
    }
  },
  {
    title: t('palindrome.examples.2.title'),
    description: t('palindrome.examples.2.description'),
    sampleText: t('palindrome.examples.2.sampleText'),
    sampleResult: t('palindrome.examples.2.sampleResult'),
    sampleOptions: {
      ...initialValues,
      symbolValue: ','
    }
  },
  {
    title: t('palindrome.examples.3.title'),
    description: t('palindrome.examples.3.description'),
    sampleText: t('palindrome.examples.3.sampleText'),
    sampleResult: t('palindrome.examples.3.sampleResult'),
    sampleOptions: {
      ...initialValues,
      splitOperatorType: 'regex',
      regexValue: '[:|;]|\\|'
    }
  }
];

export default function Palindrome({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const splitOperators: {
    title: string;
    description: string;
    type: SplitOperatorType;
  }[] = [
    {
      title: t('palindrome.controls.splitSymbol'),
      description: t('palindrome.controls.symbolDescription'),
      type: 'symbol'
    },
    {
      title: t('palindrome.controls.splitRegex'),
      type: 'regex',
      description: t('palindrome.controls.regexDescription')
    }
  ];

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const computeExternal = (
    optionsValues: typeof initialValues,
    input: string
  ) => {
    const { splitOperatorType, symbolValue, regexValue } = optionsValues;
    const separator = splitOperatorType === 'symbol' ? symbolValue : regexValue;
    setResult(palindromeList(splitOperatorType, input, separator));
  };

  const getGroups: GetGroupsType<typeof initialValues> = ({
    values,
    updateField
  }) => [
    {
      title: t('palindrome.controls.splitOptions'),
      component: splitOperators.map(({ title, description, type }) => (
        <RadioWithTextField
          key={type}
          checked={type === values.splitOperatorType}
          title={title}
          fieldName={'splitOperatorType'}
          description={description}
          value={values[`${type}Value`]}
          onRadioClick={() => updateField('splitOperatorType', type)}
          onTextChange={(val) => updateField(`${type}Value`, val)}
        />
      ))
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
      inputComponent={<ToolTextInput value={input} onChange={setInput} />}
      resultComponent={
        <ToolTextResult
          title={t('palindrome.controls.resultTitle')}
          value={result}
        />
      }
      exampleCards={getExampleCards(t)}
    />
  );
}
