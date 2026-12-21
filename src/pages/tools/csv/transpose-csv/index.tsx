import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { CardExampleType } from '@components/examples/ToolExamples';
import { transposeCSV } from './service';
import { InitialValuesType } from './types';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import SelectWithDesc from '@components/options/SelectWithDesc';

const initialValues: InitialValuesType = {
  separator: ',',
  commentCharacter: '#',
  customFill: false,
  customFillValue: 'x',
  quoteChar: '"'
};

const getExampleCards = (
  t: TFunction<'csv'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('transposeCsv.examples.1.title'),
    description: t('transposeCsv.examples.1.description'),
    sampleText: `foo,bar,baz
val1,val2,val3`,
    sampleResult: `foo,val1
bar,val2
baz,val3`,
    sampleOptions: {
      separator: ',',
      commentCharacter: '#',
      customFill: false,
      customFillValue: 'x',
      quoteChar: '"'
    }
  },
  {
    title: t('transposeCsv.examples.2.title'),
    description: t('transposeCsv.examples.2.description'),
    sampleText: t('transposeCsv.examples.2.sampleText'),
    sampleResult: t('transposeCsv.examples.2.sampleResult'),
    sampleOptions: {
      separator: ',',
      commentCharacter: '#',
      customFill: false,
      customFillValue: 'x',
      quoteChar: '"'
    }
  },
  {
    title: t('transposeCsv.examples.3.title'),
    description: t('transposeCsv.examples.3.description'),
    sampleText: t('transposeCsv.examples.3.sampleText'),
    sampleResult: t('transposeCsv.examples.3.sampleResult'),
    sampleOptions: {
      separator: ',',
      commentCharacter: '#',
      customFill: true,
      customFillValue: '•',
      quoteChar: '"'
    }
  }
];
export default function TransposeCsv({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('csv');

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (values: InitialValuesType, input: string) => {
    setResult(transposeCSV(input, values));
  };

  const getGroups: GetGroupsType<InitialValuesType> | null = ({
    values,
    updateField
  }) => [
    {
      title: t('transposeCsv.controls.inputOptions'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.separator}
            onOwnChange={(val) => updateField('separator', val)}
            description={t('transposeCsv.controls.inputDelimiter')}
          />
          <TextFieldWithDesc
            value={values.quoteChar}
            onOwnChange={(val) => updateField('quoteChar', val)}
            description={t('transposeCsv.controls.inputQuote')}
          />
          <TextFieldWithDesc
            value={values.commentCharacter}
            onOwnChange={(val) => updateField('commentCharacter', val)}
            description={t('transposeCsv.controls.commentPrefix')}
          />
        </Box>
      )
    },
    {
      title: t('transposeCsv.controls.fillOptions'),
      component: (
        <Box>
          <SelectWithDesc
            selected={values.customFill}
            options={[
              { label: t('transposeCsv.controls.fillEmpty'), value: false },
              { label: t('transposeCsv.controls.fillCustom'), value: true }
            ]}
            onChange={(value) => updateField('customFill', value)}
            description={t('transposeCsv.controls.fillDescription')}
          />

          {values.customFill && (
            <TextFieldWithDesc
              value={values.customFillValue}
              onOwnChange={(val) => updateField('customFillValue', val)}
              description={t('transposeCsv.controls.customFillValue')}
            />
          )}
        </Box>
      )
    }
  ];
  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={
        <ToolTextInput
          title={t('transposeCsv.controls.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('transposeCsv.controls.resultTitle')}
          value={result}
        />
      }
      initialValues={initialValues}
      exampleCards={getExampleCards(t)}
      getGroups={getGroups}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('common.infoTitle', { title }),
        description: longDescription
      }}
    />
  );
}
