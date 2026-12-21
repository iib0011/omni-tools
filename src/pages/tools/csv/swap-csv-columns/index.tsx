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
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import SimpleRadio from '@components/options/SimpleRadio';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import { csvColumnsSwap } from './service';
import { getCsvHeaders } from '@utils/csv';
import { InitialValuesType } from './types';

const initialValues: InitialValuesType = {
  fromPositionStatus: true,
  toPositionStatus: true,
  fromPosition: '1',
  toPosition: '2',
  fromHeader: '',
  toHeader: '',
  emptyValuesFilling: true,
  customFiller: '',
  deleteComment: true,
  commentCharacter: '#',
  emptyLines: true
};

const getExampleCards = (
  t: TFunction<'csv'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('swapCsvColumns.examples.1.title'),
    description: t('swapCsvColumns.examples.1.description'),
    sampleText: t('swapCsvColumns.examples.1.sampleText'),
    sampleResult: t('swapCsvColumns.examples.1.sampleResult'),
    sampleOptions: {
      fromPositionStatus: true,
      toPositionStatus: true,
      fromPosition: '1',
      toPosition: '2',
      fromHeader: t('swapCsvColumns.examples.1.fromHeader'),
      toHeader: t('swapCsvColumns.examples.1.toHeader'),
      emptyValuesFilling: false,
      customFiller: '*',
      deleteComment: false,
      commentCharacter: '',
      emptyLines: false
    }
  },
  {
    title: t('swapCsvColumns.examples.2.title'),
    description: t('swapCsvColumns.examples.2.description'),
    sampleText: t('swapCsvColumns.examples.2.sampleText'),
    sampleResult: t('swapCsvColumns.examples.2.sampleResult'),
    sampleOptions: {
      fromPositionStatus: false,
      toPositionStatus: false,
      fromPosition: '1',
      toPosition: '2',
      fromHeader: t('swapCsvColumns.examples.2.fromHeader'),
      toHeader: t('swapCsvColumns.examples.2.toHeader'),
      emptyValuesFilling: false,
      customFiller: '*',
      deleteComment: false,
      commentCharacter: '',
      emptyLines: false
    }
  },
  {
    title: t('swapCsvColumns.examples.3.title'),
    description: t('swapCsvColumns.examples.3.description'),
    sampleText: t('swapCsvColumns.examples.3.sampleText'),
    sampleResult: t('swapCsvColumns.examples.3.sampleResult'),
    sampleOptions: {
      fromPositionStatus: false,
      toPositionStatus: true,
      fromPosition: '1',
      toPosition: '4',
      fromHeader: t('swapCsvColumns.examples.3.fromHeader'),
      toHeader: t('swapCsvColumns.examples.3.toHeader'),
      emptyValuesFilling: true,
      customFiller: 'x',
      deleteComment: true,
      commentCharacter: '#',
      emptyLines: true
    }
  }
];

export default function CsvToTsv({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('csv');

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: InitialValuesType, input: string) => {
    setResult(csvColumnsSwap(input, optionsValues));
  };

  const headers = getCsvHeaders(input);
  const headerOptions = headers.map((item) => ({
    label: `${item}`,
    value: item
  }));

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('swapCsvColumns.controls.fromColumn'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('fromPositionStatus', true)}
            title={t('swapCsvColumns.controls.fromPosition')}
            checked={values.fromPositionStatus}
          />
          {values.fromPositionStatus && (
            <TextFieldWithDesc
              description={t('swapCsvColumns.controls.fromPositionDescription')}
              value={values.fromPosition}
              onOwnChange={(val) => updateField('fromPosition', val)}
              type="number"
              inputProps={{ min: 1, max: headers.length }}
            />
          )}

          <SimpleRadio
            onClick={() => updateField('fromPositionStatus', false)}
            title={t('swapCsvColumns.controls.fromHeader')}
            checked={!values.fromPositionStatus}
          />
          {!values.fromPositionStatus && (
            <SelectWithDesc
              selected={values.fromHeader}
              options={headerOptions}
              onChange={(value) => updateField('fromHeader', value)}
              description={t('swapCsvColumns.controls.fromHeaderDescription')}
            />
          )}
        </Box>
      )
    },
    {
      title: t('swapCsvColumns.controls.toColumn'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('toPositionStatus', true)}
            title={t('swapCsvColumns.controls.toPosition')}
            checked={values.toPositionStatus}
          />
          {values.toPositionStatus && (
            <TextFieldWithDesc
              description={t('swapCsvColumns.controls.toPositionDescription')}
              value={values.toPosition}
              onOwnChange={(val) => updateField('toPosition', val)}
              type="number"
              inputProps={{ min: 1, max: headers.length }}
            />
          )}
          <SimpleRadio
            onClick={() => updateField('toPositionStatus', false)}
            title={t('swapCsvColumns.controls.toHeader')}
            checked={!values.toPositionStatus}
          />
          {!values.toPositionStatus && (
            <SelectWithDesc
              selected={values.toHeader}
              options={headerOptions}
              onChange={(value) => updateField('toHeader', value)}
              description={t('swapCsvColumns.controls.toHeaderDescription')}
            />
          )}
        </Box>
      )
    },
    {
      title: t('swapCsvColumns.controls.incompleteData'),
      component: (
        <Box>
          <SelectWithDesc
            selected={values.emptyValuesFilling}
            options={[
              { label: t('swapCsvColumns.controls.fillEmpty'), value: true },
              { label: t('swapCsvColumns.controls.fillCustom'), value: false }
            ]}
            onChange={(value) => updateField('emptyValuesFilling', value)}
            description={t('swapCsvColumns.controls.fillDescription')}
          />
          {!values.emptyValuesFilling && (
            <TextFieldWithDesc
              description={t('swapCsvColumns.controls.customFillValue')}
              value={values.customFiller}
              onOwnChange={(val) => updateField('customFiller', val)}
            />
          )}
        </Box>
      )
    },
    {
      title: t('swapCsvColumns.controls.commentsAndEmptyLines'),
      component: (
        <Box>
          <CheckboxWithDesc
            checked={values.deleteComment}
            onChange={(value) => updateField('deleteComment', value)}
            title={t('swapCsvColumns.controls.deleteComments')}
            description={t('swapCsvColumns.controls.deleteCommentsDescription')}
          />
          {values.deleteComment && (
            <TextFieldWithDesc
              description={t('swapCsvColumns.controls.commentPrefix')}
              value={values.commentCharacter}
              onOwnChange={(val) => updateField('commentCharacter', val)}
            />
          )}

          <CheckboxWithDesc
            checked={values.emptyLines}
            onChange={(value) => updateField('emptyLines', value)}
            title={t('swapCsvColumns.controls.deleteEmptyLines')}
            description={t(
              'swapCsvColumns.controls.deleteEmptyLinesDescription'
            )}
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
        title: t('common.infoTitle', { title }),
        description: longDescription
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
