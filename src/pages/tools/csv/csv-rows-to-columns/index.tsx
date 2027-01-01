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
import SelectWithDesc from '@components/options/SelectWithDesc';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import { csvRowsToColumns } from './service';

const initialValues = {
  emptyValuesFilling: false,
  customFiller: 'x',
  commentCharacter: '//'
};
type InitialValuesType = typeof initialValues;
const getExampleCards = (
  t: TFunction<'csv'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('csvRowsToColumns.examples.1.title'),
    description: t('csvRowsToColumns.examples.1.description'),
    sampleText: `a,b,c,d,e,f`,
    sampleResult: `a
b
c
d
e
f`,
    sampleOptions: {
      emptyValuesFilling: true,
      customFiller: '1',
      commentCharacter: '#'
    }
  },
  {
    title: t('csvRowsToColumns.examples.2.title'),
    description: t('csvRowsToColumns.examples.2.description'),
    sampleText: t('csvRowsToColumns.examples.2.sampleText'),
    sampleResult: t('csvRowsToColumns.examples.2.sampleResult'),
    sampleOptions: {
      emptyValuesFilling: true,
      customFiller: '1',
      commentCharacter: '//'
    }
  },
  {
    title: t('csvRowsToColumns.examples.3.title'),
    description: t('csvRowsToColumns.examples.3.description'),
    sampleText: t('csvRowsToColumns.examples.3.sampleText'),
    sampleResult: t('csvRowsToColumns.examples.3.sampleResult'),
    sampleOptions: {
      emptyValuesFilling: false,
      customFiller: 'NA',
      commentCharacter: '#'
    }
  }
];

export default function CsvRowsToColumns({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation(['csv', 'translation']);

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: typeof initialValues, input: string) => {
    setResult(
      csvRowsToColumns(
        input,
        optionsValues.emptyValuesFilling,
        optionsValues.customFiller,
        optionsValues.commentCharacter
      )
    );
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('csvRowsToColumns.options.fixTitle'),
      component: (
        <Box>
          <SelectWithDesc
            selected={values.emptyValuesFilling}
            options={[
              { label: t('csvRowsToColumns.options.fillEmpty'), value: true },
              { label: t('csvRowsToColumns.options.fillCustom'), value: false }
            ]}
            onChange={(value) => updateField('emptyValuesFilling', value)}
            description={t('csvRowsToColumns.options.fillDesc')}
          />
          {!values.emptyValuesFilling && (
            <TextFieldWithDesc
              value={values.customFiller}
              onOwnChange={(val) => updateField('customFiller', val)}
              description={t('csvRowsToColumns.options.fillerDesc')}
            />
          )}
        </Box>
      )
    },
    {
      title: t('csvRowsToColumns.options.commentsTitle'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.commentCharacter}
            onOwnChange={(val) => updateField('commentCharacter', val)}
            description={t('csvRowsToColumns.options.commentDesc')}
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
