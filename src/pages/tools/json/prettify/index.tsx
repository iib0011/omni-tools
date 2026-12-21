import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import ToolCodeInput from '@components/input/ToolCodeInput';
import ToolCodeResult from '@components/result/ToolCodeResult';
import { beautifyJson } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import RadioWithTextField from '@components/options/RadioWithTextField';
import SimpleRadio from '@components/options/SimpleRadio';
import { updateNumberField } from '../../../../utils/string';
import ToolContent from '@components/ToolContent';
import { useTranslation } from 'react-i18next';
import { InitialValuesType } from './types';

const initialValues: InitialValuesType = {
  indentationType: 'space',
  spacesCount: 2
};

const getExampleCards = (
  t: TFunction<'json'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('prettify.examples.1.title'),
    description: t('prettify.examples.1.description'),
    sampleText: `[
 1,
2,3
]`,
    sampleResult: `[
    1,
    2,
    3
]`,
    sampleOptions: {
      indentationType: 'space',
      spacesCount: 4
    }
  },
  {
    title: t('prettify.examples.2.title'),
    description: t('prettify.examples.2.description'),
    sampleText: t('prettify.examples.2.sampleText'),
    sampleResult: t('prettify.examples.2.sampleResult'),
    sampleOptions: {
      indentationType: 'space',
      spacesCount: 2
    }
  },
  {
    title: t('prettify.examples.3.title'),
    description: t('prettify.examples.3.description'),
    sampleText: t('prettify.examples.3.sampleText'),
    sampleResult: t('prettify.examples.3.sampleResult'),
    sampleOptions: {
      indentationType: 'tab',
      spacesCount: 0
    }
  }
];

export default function PrettifyJson({ title }: ToolComponentProps) {
  const { t } = useTranslation('json');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: InitialValuesType, input: any) => {
    if (input) setResult(beautifyJson(input, optionsValues));
  };

  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={
        <ToolCodeInput
          title={t('prettify.inputTitle')}
          value={input}
          onChange={setInput}
          language="json"
        />
      }
      resultComponent={
        <ToolCodeResult
          title={t('prettify.resultTitle')}
          value={result}
          language="json"
        />
      }
      initialValues={initialValues}
      getGroups={({ values, updateField }) => [
        {
          title: t('prettify.indentation'),
          component: (
            <Box>
              <RadioWithTextField
                checked={values.indentationType === 'space'}
                title={t('prettify.useSpaces')}
                fieldName={'indentationType'}
                description={t('prettify.useSpacesDescription')}
                value={values.spacesCount.toString()}
                onRadioClick={() => updateField('indentationType', 'space')}
                onTextChange={(val) =>
                  updateNumberField(val, 'spacesCount', updateField)
                }
              />
              <SimpleRadio
                onClick={() => updateField('indentationType', 'tab')}
                checked={values.indentationType === 'tab'}
                description={t('prettify.useTabsDescription')}
                title={t('prettify.useTabs')}
              />
            </Box>
          )
        }
      ]}
      compute={compute}
      setInput={setInput}
      exampleCards={getExampleCards(t)}
      toolInfo={{
        title: t('prettify.toolInfo.title'),
        description: t('prettify.toolInfo.description')
      }}
    />
  );
}
