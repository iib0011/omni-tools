import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolCodeInput from '@components/input/ToolCodeInput';
import ToolCodeResult from '@components/result/ToolCodeResult';
import { stringifyJson } from './service';
import { ToolComponentProps } from '@tools/defineTool';
import RadioWithTextField from '@components/options/RadioWithTextField';
import SimpleRadio from '@components/options/SimpleRadio';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { updateNumberField } from '@utils/string';
import { CardExampleType } from '@components/examples/ToolExamples';
import { InitialValuesType } from './types';
import { useTranslation } from 'react-i18next';

const initialValues: InitialValuesType = {
  indentationType: 'space',
  spacesCount: 2,
  escapeHtml: false
};

const getExampleCards = (
  t: TFunction<'json'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('stringify.examples.1.title'),
    description: t('stringify.examples.1.description'),
    sampleText: t('stringify.examples.1.sampleText'),
    sampleResult: t('stringify.examples.1.sampleResult'),
    sampleOptions: {
      indentationType: 'space',
      spacesCount: 2,
      escapeHtml: false
    }
  },
  {
    title: t('stringify.examples.2.title'),
    description: t('stringify.examples.2.description'),
    sampleText: t('stringify.examples.2.sampleText'),
    sampleResult: t('stringify.examples.2.sampleResult'),
    sampleOptions: {
      indentationType: 'space',
      spacesCount: 4,
      escapeHtml: false
    }
  },
  {
    title: t('stringify.examples.3.title'),
    description: t('stringify.examples.3.description'),
    sampleText: t('stringify.examples.3.sampleText'),
    sampleResult: t('stringify.examples.3.sampleResult'),
    sampleOptions: {
      indentationType: 'space',
      spacesCount: 2,
      escapeHtml: true
    }
  }
];

export default function StringifyJson({ title }: ToolComponentProps) {
  const { t } = useTranslation('json');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (values: InitialValuesType, input: string) => {
    if (input) {
      try {
        setResult(stringifyJson(input, values));
      } catch (error) {
        setResult(
          `${error instanceof Error ? error.message : 'Invalid Json format'}`
        );
      }
    }
  };

  return (
    <ToolContent
      title={title}
      input={input}
      setInput={setInput}
      initialValues={initialValues}
      compute={compute}
      exampleCards={getExampleCards(t)}
      inputComponent={
        <ToolCodeInput
          title={t('stringify.inputTitle')}
          value={input}
          onChange={setInput}
          language="json"
        />
      }
      resultComponent={
        <ToolCodeResult
          title={t('stringify.resultTitle')}
          value={result}
          language={'json'}
        />
      }
      getGroups={({ values, updateField }) => [
        {
          title: t('stringify.options.indentationTitle'),
          component: (
            <Box>
              <RadioWithTextField
                checked={values.indentationType === 'space'}
                title={t('stringify.options.useSpaceTitle')}
                fieldName="indentationType"
                description={t('stringify.options.useSpaceDesc')}
                value={values.spacesCount.toString()}
                onRadioClick={() => updateField('indentationType', 'space')}
                onTextChange={(val) =>
                  updateNumberField(val, 'spacesCount', updateField)
                }
              />
              <SimpleRadio
                onClick={() => updateField('indentationType', 'tab')}
                checked={values.indentationType === 'tab'}
                description={t('stringify.controls.indentTabs')}
                title={t('stringify.options.useTabTitle')}
              />
            </Box>
          )
        },
        {
          title: t('stringify.options.optionsTitle'),
          component: (
            <CheckboxWithDesc
              checked={values.escapeHtml}
              onChange={(value) => updateField('escapeHtml', value)}
              title={t('stringify.options.escapeHtmlTitle')}
              description={t('stringify.options.escapeHtmlDesc')}
            />
          )
        }
      ]}
      toolInfo={{
        title: t('stringify.toolInfo.title'),
        description: t('stringify.toolInfo.description')
      }}
    />
  );
}
