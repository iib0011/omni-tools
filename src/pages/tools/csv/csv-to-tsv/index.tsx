import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Box } from '@mui/material';
import ToolContent from '@components/ToolContent';
import { GetGroupsType } from '@components/options/ToolOptions';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { CardExampleType } from '@components/examples/ToolExamples';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import { csvToTsv } from './service';

const initialValues = {
  delimiter: ',',
  quoteCharacter: '"',
  commentCharacter: '#',
  header: true,
  emptyLines: true
};
type InitialValuesType = typeof initialValues;
const getExampleCards = (
  t: TFunction<'csv'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('csvToTsv.examples.1.title'),
    description: t('csvToTsv.examples.1.description'),
    sampleText: t('csvToTsv.examples.1.sampleText'),
    sampleResult: t('csvToTsv.examples.1.sampleResult'),
    sampleOptions: {
      delimiter: ',',
      quoteCharacter: '"',
      commentCharacter: '#',
      header: true,
      emptyLines: true
    }
  },
  {
    title: t('csvToTsv.examples.2.title'),
    description: t('csvToTsv.examples.2.description'),
    sampleText: t('csvToTsv.examples.2.sampleText'),
    sampleResult: t('csvToTsv.examples.2.sampleResult'),
    sampleOptions: {
      delimiter: ';',
      quoteCharacter: '"',
      commentCharacter: '#',
      header: false,
      emptyLines: true
    }
  },
  {
    title: t('csvToTsv.examples.3.title'),
    description: t('csvToTsv.examples.3.description'),
    sampleText: t('csvToTsv.examples.3.sampleText'),
    sampleResult: t('csvToTsv.examples.3.sampleResult'),
    sampleOptions: {
      delimiter: ',',
      quoteCharacter: '"',
      commentCharacter: '#',
      header: true,
      emptyLines: true
    }
  }
];

export default function CsvToTsv({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation(['csv', 'translation']);

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: typeof initialValues, input: string) => {
    setResult(
      csvToTsv(
        input,
        optionsValues.delimiter,
        optionsValues.quoteCharacter,
        optionsValues.commentCharacter,
        optionsValues.header,
        optionsValues.emptyLines
      )
    );
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('csvToTsv.options.formatTitle'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.delimiter}
            onOwnChange={(val) => updateField('delimiter', val)}
            description={t('csvToTsv.options.separatorDesc')}
          />
          <TextFieldWithDesc
            value={values.quoteCharacter}
            onOwnChange={(val) => updateField('quoteCharacter', val)}
            description={t('csvToTsv.options.quoteDesc')}
          />
          <TextFieldWithDesc
            value={values.commentCharacter}
            onOwnChange={(val) => updateField('commentCharacter', val)}
            description={t('csvToTsv.options.commentDesc')}
          />
        </Box>
      )
    },
    {
      title: t('csvToTsv.options.conversionTitle'),
      component: (
        <Box>
          <CheckboxWithDesc
            checked={values.header}
            onChange={(value) => updateField('header', value)}
            title={t('csvToTsv.options.useHeaders')}
            description={t('csvToTsv.options.useHeadersDesc')}
          />
          <CheckboxWithDesc
            checked={values.emptyLines}
            onChange={(value) => updateField('emptyLines', value)}
            title={t('csvToTsv.options.ignoreEmptyLines')}
            description={t('csvToTsv.options.ignoreEmptyLinesDesc')}
          />
        </Box>
      )
    }
  ];

  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={<ToolTextInput value={input} onChange={setInput} />}
      resultComponent={<ToolTextResult value={result} />}
      initialValues={initialValues}
      getGroups={getGroups}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('translation:toolInfo.whatIs', { title }),
        description: longDescription
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
