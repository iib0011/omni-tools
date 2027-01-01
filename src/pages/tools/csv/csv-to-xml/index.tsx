import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { convertCsvToXml } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { Box } from '@mui/material';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import { InitialValuesType } from './types';

const initialValues: InitialValuesType = {
  delimiter: ',',
  quote: '"',
  comment: '#',
  useHeaders: true,
  skipEmptyLines: true
};

const getExampleCards = (
  t: TFunction<'csv'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('csvToXml.examples.1.title'),
    description: t('csvToXml.examples.1.description'),
    sampleText: t('csvToXml.examples.1.sampleText'),
    sampleResult: t('csvToXml.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues,
      useHeaders: true
    }
  }
];

export default function CsvToXml({ title }: ToolComponentProps) {
  const { t } = useTranslation('csv');

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (values: InitialValuesType, input: string) => {
    if (input) {
      try {
        const xmlResult = convertCsvToXml(input, values);
        setResult(xmlResult);
      } catch (error) {
        setResult(
          `Error: ${
            error instanceof Error ? error.message : 'Invalid CSV format'
          }`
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
        <ToolTextInput
          title={t('csvToXml.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('csvToXml.resultTitle')}
          value={result}
          extension={'xml'}
        />
      }
      getGroups={({ values, updateField }) => [
        {
          title: t('csvToXml.options.inputTitle'),
          component: (
            <Box>
              <TextFieldWithDesc
                description={t('csvToXml.options.separatorDesc')}
                value={values.delimiter}
                onOwnChange={(val) => updateField('delimiter', val)}
              />
              <TextFieldWithDesc
                description={t('csvToXml.options.quoteDesc')}
                onOwnChange={(val) => updateField('quote', val)}
                value={values.quote}
              />
              <TextFieldWithDesc
                description={t('csvToXml.options.commentDesc')}
                value={values.comment}
                onOwnChange={(val) => updateField('comment', val)}
              />
            </Box>
          )
        },
        {
          title: t('csvToXml.options.conversionTitle'),
          component: (
            <Box>
              <CheckboxWithDesc
                checked={values.useHeaders}
                onChange={(value) => updateField('useHeaders', value)}
                title={t('csvToXml.options.useHeaders')}
                description={t('csvToXml.options.useHeadersDesc')}
              />
              <CheckboxWithDesc
                checked={values.skipEmptyLines}
                onChange={(value) => updateField('skipEmptyLines', value)}
                title={t('csvToXml.options.skipEmptyLines')}
                description={t('csvToXml.options.skipEmptyLinesDesc')}
              />
            </Box>
          )
        }
      ]}
    />
  );
}
