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
  const { t } = useTranslation(['csv', 'translation']);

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
      title: t('csvToYaml.options.inputTitle'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.csvSeparator}
            onOwnChange={(val) => updateField('csvSeparator', val)}
            description={t('csvToYaml.options.separatorDesc')}
          />
          <TextFieldWithDesc
            value={values.quoteCharacter}
            onOwnChange={(val) => updateField('quoteCharacter', val)}
            description={t('csvToYaml.options.quoteDesc')}
          />
          <TextFieldWithDesc
            value={values.commentCharacter}
            onOwnChange={(val) => updateField('commentCharacter', val)}
            description={t('csvToYaml.options.commentDesc')}
          />
        </Box>
      )
    },
    {
      title: t('csvToYaml.options.conversionTitle'),
      component: (
        <Box>
          <CheckboxWithDesc
            checked={values.headerRow}
            onChange={(value) => updateField('headerRow', value)}
            title={t('csvToYaml.options.useHeaders')}
            description={t('csvToYaml.options.useHeadersDesc')}
          />
          <CheckboxWithDesc
            checked={values.emptyLines}
            onChange={(value) => updateField('emptyLines', value)}
            title={t('csvToYaml.options.ignoreEmptyLines')}
            description={t('csvToYaml.options.ignoreEmptyLinesDesc')}
          />
        </Box>
      )
    },
    {
      title: t('csvToYaml.options.indentationTitle'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.spaces}
            type="number"
            onOwnChange={(val) => updateField('spaces', Number(val))}
            inputProps={{ min: 1 }}
            description={t('csvToYaml.options.spacesDesc')}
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
          title={t('csvToYaml.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('csvToYaml.resultTitle')} value={result} />
      }
      initialValues={initialValues}
      exampleCards={getExampleCards(t)}
      getGroups={getGroups}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('translation:toolInfo.whatIs', { title }),
        description: longDescription
      }}
    />
  );
}
