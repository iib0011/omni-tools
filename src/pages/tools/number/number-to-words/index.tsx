import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';
import { numberToWords } from './service';
import { InitialValuesType } from './types';

const initialValues: InitialValuesType = {
  uppercase: false,
  useAnd: true
};

const getExampleCards = (
  t: TFunction<'number'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('numberToWords.examples.1.title'),
    description: t('numberToWords.examples.1.description'),
    sampleText: `1234567`,
    sampleResult: numberToWords(`1234567`, {
      uppercase: false,
      useAnd: true
    }),
    sampleOptions: {
      uppercase: false,
      useAnd: true
    }
  },
  {
    title: t('numberToWords.examples.2.title'),
    description: t('numberToWords.examples.2.description'),
    sampleText: `3.14`,
    sampleResult: numberToWords(`3.14`, {
      uppercase: false,
      useAnd: true
    }),
    sampleOptions: {
      uppercase: false,
      useAnd: true
    }
  },
  {
    title: t('numberToWords.examples.3.title'),
    description: t('numberToWords.examples.3.description'),
    sampleText: `9500`,
    sampleResult: numberToWords(`9500`, {
      uppercase: true,
      useAnd: true
    }),
    sampleOptions: {
      uppercase: true,
      useAnd: true
    }
  },
  {
    title: t('numberToWords.examples.4.title'),
    description: t('numberToWords.examples.4.description'),
    sampleText: `42
100
0
-7`,
    sampleResult: numberToWords(
      `42
100
0
-7`,
      {
        uppercase: false,
        useAnd: true
      }
    ),
    sampleOptions: {
      uppercase: false,
      useAnd: true
    }
  }
];

export default function NumberToWords({ title }: ToolComponentProps) {
  const { t } = useTranslation('number');
  const [input, setInput] = useState<string>('');
  const [options, setOptions] = useState(initialValues);
  const result = numberToWords(input, options);

  return (
    <ToolContent
      title={title}
      input={input}
      setInput={setInput}
      exampleCards={getExampleCards(t)}
      initialValues={initialValues}
      inputComponent={
        <ToolTextInput
          title={t('numberToWords.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('numberToWords.outputTitle')} value={result} />
      }
      getGroups={({ values, updateField }) => [
        {
          title: t('numberToWords.options.title'),
          component: (
            <React.Fragment>
              <CheckboxWithDesc
                title={t('numberToWords.options.uppercase')}
                description={t('numberToWords.options.uppercaseDescription')}
                checked={values.uppercase}
                onChange={(value) => updateField('uppercase', value)}
              />
              <CheckboxWithDesc
                title={t('numberToWords.options.useAnd')}
                description={t('numberToWords.options.useAndDescription')}
                checked={values.useAnd}
                onChange={(value) => updateField('useAnd', value)}
              />
            </React.Fragment>
          )
        }
      ]}
      compute={setOptions}
      toolInfo={{
        title: t('numberToWords.toolInfo.title'),
        description: t('numberToWords.toolInfo.description')
      }}
    />
  );
}
