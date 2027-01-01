import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import { Box, FormControlLabel, Switch } from '@mui/material';
import ToolContent from '@components/ToolContent';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import SelectWithDesc from '@components/options/SelectWithDesc';
import { GetGroupsType } from '@components/options/ToolOptions';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';
import { convertTable } from './service';
import { InitialValuesType, TableFormat } from './types';
const initialValues: InitialValuesType = {
  autodetect: true,
  inputFormat: 'csv',
  outputFormat: 'markdown'
};

const formatOptions: { label: string; value: TableFormat }[] = [
  { label: 'Markdown', value: 'markdown' },
  { label: 'CSV', value: 'csv' },
  { label: 'TSV', value: 'tsv' },
  { label: 'HTML', value: 'html' },
  { label: 'MySQL', value: 'mysql' },
  { label: 'JSON', value: 'json' }
];

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('tableTextConverter.examples.1.title'),
    description: t('tableTextConverter.examples.1.description'),
    sampleText: t('tableTextConverter.examples.1.sampleText'),
    sampleResult: t('tableTextConverter.examples.1.sampleResult'),
    sampleOptions: {
      autodetect: false,
      inputFormat: 'markdown',
      outputFormat: 'csv'
    }
  },
  {
    title: t('tableTextConverter.examples.2.title'),
    description: t('tableTextConverter.examples.2.description'),
    sampleText: t('tableTextConverter.examples.2.sampleText'),
    sampleResult: t('tableTextConverter.examples.2.sampleResult'),
    sampleOptions: {
      autodetect: false,
      inputFormat: 'html',
      outputFormat: 'markdown'
    }
  },
  {
    title: t('tableTextConverter.examples.3.title'),
    description: t('tableTextConverter.examples.3.description'),
    sampleText: t('tableTextConverter.examples.3.sampleText'),
    sampleResult: t('tableTextConverter.examples.3.sampleResult'),
    sampleOptions: {
      autodetect: false,
      inputFormat: 'mysql',
      outputFormat: 'markdown'
    }
  }
];

const extensionByFormat: Record<TableFormat, string> = {
  markdown: 'md',
  csv: 'csv',
  tsv: 'tsv',
  html: 'html',
  mysql: 'txt',
  json: 'json'
};

export default function TableTextConverter({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation(['string', 'translation']);
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [extension, setExtension] = useState<string>('txt');

  const compute = (values: InitialValuesType, input: string) => {
    if (!input) {
      setResult('');
      return;
    }
    try {
      setResult(convertTable(input, values));
      setExtension(extensionByFormat[values.outputFormat]);
    } catch (error) {
      setResult(
        `${t('tableTextConverter.error')}: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      setExtension('txt');
    }
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('tableTextConverter.options'),
      component: (
        <Box>
          <Box sx={{ mb: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={values.autodetect}
                  onChange={(e) => {
                    updateField('autodetect', e.target.checked);
                  }}
                />
              }
              label={t('tableTextConverter.autoDetect')}
            />
          </Box>
          {!values.autodetect && (
            <SelectWithDesc
              selected={values.inputFormat}
              options={formatOptions}
              onChange={(value) => updateField('inputFormat', value)}
              description={t('tableTextConverter.inputFormat')}
            />
          )}
          <SelectWithDesc
            selected={values.outputFormat}
            options={formatOptions}
            onChange={(value) => updateField('outputFormat', value)}
            description={t('tableTextConverter.outputFormat')}
          />
        </Box>
      )
    }
  ];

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
          title={t('tableTextConverter.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('tableTextConverter.resultTitle')}
          value={result}
          extension={extension}
        />
      }
      getGroups={getGroups}
      toolInfo={{
        title: t('translation:toolInfo.whatIs', { title }),
        description: longDescription
      }}
    />
  );
}
