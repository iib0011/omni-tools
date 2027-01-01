import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolCodeInput from '@components/input/ToolCodeInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { convertTsvToJson } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { GetGroupsType } from '@components/options/ToolOptions';
import { ToolComponentProps } from '@tools/defineTool';
import { Box } from '@mui/material';
import { updateNumberField } from '@utils/string';
import SimpleRadio from '@components/options/SimpleRadio';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import { InitialValuesType } from './types';
import { UnclosedQuoteError } from '@utils/csv';
import { useTranslation } from 'react-i18next';

const initialValues: InitialValuesType = {
  delimiter: '\t',
  quoteChar: '"',
  comment: '#',
  useHeaders: true,
  skipEmptyLines: true,
  dynamicTypes: true,
  indentationType: 'space',
  spacesCount: 2
};

const getExampleCards = (
  t: TFunction<'csv'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('tsvToJson.examples.1.title'),
    description: t('tsvToJson.examples.1.description'),
    sampleText: t('tsvToJson.examples.1.sampleText'),
    sampleResult: t('tsvToJson.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues,
      useHeaders: true,
      dynamicTypes: true
    }
  },
  {
    title: t('tsvToJson.examples.2.title'),
    description: t('tsvToJson.examples.2.description'),
    sampleText: t('tsvToJson.examples.2.sampleText'),
    sampleResult: t('tsvToJson.examples.2.sampleResult'),
    sampleOptions: {
      ...initialValues,
      useHeaders: false,
      indentationType: 'none'
    }
  },
  {
    title: t('tsvToJson.examples.3.title'),
    description: t('tsvToJson.examples.3.description'),
    sampleText: t('tsvToJson.examples.3.sampleText'),
    sampleResult: t('tsvToJson.examples.3.sampleResult'),
    sampleOptions: {
      ...initialValues
    }
  }
];

export default function TsvToJson({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation(['csv', 'translation']);
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string | null>('');

  const compute = (values: InitialValuesType, input: string) => {
    try {
      setResult(convertTsvToJson(input, values));
    } catch (error) {
      if (!(error instanceof UnclosedQuoteError)) throw error;
      setResult(null);
    }
  };

  const getGroups: GetGroupsType<InitialValuesType> | null = ({
    values,
    updateField
  }) => [
    {
      title: t('tsvToJson.options.inputTitle'),
      component: (
        <Box>
          <TextFieldWithDesc
            description={t('tsvToJson.options.quote')}
            onOwnChange={(val) => updateField('quoteChar', val)}
            value={values.quoteChar}
          />
          <TextFieldWithDesc
            description={t('tsvToJson.options.comment')}
            value={values.comment}
            onOwnChange={(val) => updateField('comment', val)}
          />
        </Box>
      )
    },
    {
      title: t('tsvToJson.options.conversionTitle'),
      component: (
        <Box>
          <CheckboxWithDesc
            checked={values.useHeaders}
            onChange={(value) => updateField('useHeaders', value)}
            title={t('tsvToJson.options.useHeaders')}
            description={t('tsvToJson.options.useHeadersDesc')}
          />
          <CheckboxWithDesc
            checked={values.dynamicTypes}
            onChange={(value) => updateField('dynamicTypes', value)}
            title={t('tsvToJson.options.dynamicTypes')}
            description={t('tsvToJson.options.dynamicTypesDesc')}
          />
        </Box>
      )
    },
    {
      title: t('tsvToJson.options.outputTitle'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('indentationType', 'space')}
            checked={values.indentationType === 'space'}
            title={t('tsvToJson.options.spaces')}
          />
          {values.indentationType === 'space' && (
            <TextFieldWithDesc
              description={t('tsvToJson.options.spacesCount')}
              value={values.spacesCount}
              onOwnChange={(val) =>
                updateNumberField(val, 'spacesCount', updateField)
              }
              type="number"
            />
          )}
          <SimpleRadio
            onClick={() => updateField('indentationType', 'tab')}
            checked={values.indentationType === 'tab'}
            title={t('tsvToJson.options.tab')}
          />
          <SimpleRadio
            onClick={() => updateField('indentationType', 'none')}
            checked={values.indentationType === 'none'}
            title={t('tsvToJson.options.minify')}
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
      getGroups={getGroups}
      inputComponent={
        <ToolCodeInput
          title={t('tsvToJson.inputTitle')}
          value={input}
          onChange={setInput}
          language="tsv"
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('tsvToJson.resultTitle')}
          value={result ?? t('common.unclosedQuote')}
          extension={'json'}
          keepSpecialCharacters
        />
      }
      toolInfo={{
        title: t('translation:toolInfo.whatIs', { title }),
        description: longDescription
      }}
    />
  );
}
