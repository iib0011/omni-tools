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
import { main } from './service';
import { InitialValuesType } from './types';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';

const initialValues: InitialValuesType = {
  csvSeparator: ',',
  quoteCharacter: '"',
  commentCharacter: '#',
  emptyLines: true,
  headerRow: true,
  spaces: 2
};

const getExampleCards = (
  t: TFunction<'csv'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('csvToYaml.examples.1.title'),
    description: t('csvToYaml.examples.1.description'),
    sampleText: t('csvToYaml.examples.1.sampleText'),
    sampleResult: t('csvToYaml.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues,
      headerRow: false
    }
  },
  {
    title: t('csvToYaml.examples.2.title'),
    description: t('csvToYaml.examples.2.description'),
    sampleText: t('csvToYaml.examples.2.sampleText'),
    sampleResult: t('csvToYaml.examples.2.sampleResult'),
    sampleOptions: {
      ...initialValues
    }
  },
  {
    title: t('csvToYaml.examples.3.title'),
    description: t('csvToYaml.examples.3.description'),
    sampleText: t('csvToYaml.examples.3.sampleText'),
    sampleResult: t('csvToYaml.examples.3.sampleResult'),
    sampleOptions: {
      ...initialValues,
      csvSeparator: ';'
    }
  }
];
export default function CsvToYaml({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('csv');

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: InitialValuesType, input: string) => {
    setResult(main(input, optionsValues));
  };

  const getGroups: GetGroupsType<InitialValuesType> | null = ({
    values,
    updateField
  }) => [
    {
      title: t('csvToYaml.controls.inputOptions'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.csvSeparator}
            onOwnChange={(val) => updateField('csvSeparator', val)}
            description={t('csvToYaml.controls.delimiter')}
          />
          <TextFieldWithDesc
            value={values.quoteCharacter}
            onOwnChange={(val) => updateField('quoteCharacter', val)}
            description={t('csvToYaml.controls.quote')}
          />
          <TextFieldWithDesc
            value={values.commentCharacter}
            onOwnChange={(val) => updateField('commentCharacter', val)}
            description={t('csvToYaml.controls.commentPrefix')}
          />
        </Box>
      )
    },
    {
      title: t('csvToYaml.controls.conversionOptions'),
      component: (
        <Box>
          <CheckboxWithDesc
            checked={values.headerRow}
            onChange={(value) => updateField('headerRow', value)}
            title={t('csvToYaml.controls.useHeaders')}
            description={t('csvToYaml.controls.useHeadersDescription')}
          />
          <CheckboxWithDesc
            checked={values.emptyLines}
            onChange={(value) => updateField('emptyLines', value)}
            title={t('csvToYaml.controls.ignoreEmptyLines')}
            description={t('csvToYaml.controls.ignoreEmptyLinesDescription')}
          />
        </Box>
      )
    },
    {
      title: t('csvToYaml.controls.indentOptions'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.spaces}
            type="number"
            onOwnChange={(val) => updateField('spaces', Number(val))}
            inputProps={{ min: 1 }}
            description={t('csvToYaml.controls.indentSpaces')}
          />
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
          title={t('csvToYaml.controls.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('csvToYaml.controls.resultTitle')}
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
