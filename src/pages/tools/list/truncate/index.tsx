import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Box } from '@mui/material';
import ToolContent from '@components/ToolContent';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { SplitOperatorType, truncateList } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { GetGroupsType } from '@components/options/ToolOptions';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import SimpleRadio from '@components/options/SimpleRadio';
import * as Yup from 'yup';

interface InitialValuesType {
  splitOperatorType: SplitOperatorType;
  splitSeparator: string;
  joinSeparator: string;
  end: boolean;
  length: string;
}

const initialValues: InitialValuesType = {
  splitOperatorType: 'symbol',
  splitSeparator: ',',
  joinSeparator: ',',
  end: true,
  length: '3'
};

const getExampleCards = (
  t: TFunction<'list'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('truncate.examples.1.title'),
    description: t('truncate.examples.1.description'),
    sampleText: t('truncate.examples.1.sampleText'),
    sampleResult: t('truncate.examples.1.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: ', ',
      joinSeparator: ',',
      end: true,
      length: '3'
    }
  },
  {
    title: t('truncate.examples.2.title'),
    description: t('truncate.examples.2.description'),
    sampleText: t('truncate.examples.2.sampleText'),
    sampleResult: t('truncate.examples.2.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: ', ',
      joinSeparator: ',',
      end: false,
      length: '2'
    }
  },
  {
    title: t('truncate.examples.3.title'),
    description: t('truncate.examples.3.description'),
    sampleText: t('truncate.examples.3.sampleText'),
    sampleResult: t('truncate.examples.3.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: ' | ',
      joinSeparator: ' - ',
      end: true,
      length: '3'
    }
  }
];

export default function Truncate({ title }: ToolComponentProps) {
  const { t } = useTranslation('list');
  const validationSchema = Yup.object({
    splitSeparator: Yup.string().required(
      t('truncate.controls.separatorRequired')
    ),
    joinSeparator: Yup.string().required(t('truncate.controls.joinRequired')),
    length: Yup.number()
      .typeError(t('truncate.controls.lengthNumber'))
      .min(0, t('truncate.controls.lengthPositive'))
      .required(t('truncate.controls.lengthRequired'))
  });

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: InitialValuesType, input: string) => {
    if (input) {
      try {
        const length = parseInt(optionsValues.length, 10);
        setResult(
          truncateList(
            optionsValues.splitOperatorType,
            input,
            optionsValues.splitSeparator,
            optionsValues.joinSeparator,
            optionsValues.end,
            length
          )
        );
      } catch (error) {
        if (error instanceof Error) {
          setResult(`Error: ${error.message}`);
        } else {
          setResult('An unknown error occurred');
        }
      }
    }
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('truncate.controls.splitOptions'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('splitOperatorType', 'symbol')}
            checked={values.splitOperatorType === 'symbol'}
            title={t('truncate.controls.splitSymbol')}
          />
          <SimpleRadio
            onClick={() => updateField('splitOperatorType', 'regex')}
            checked={values.splitOperatorType === 'regex'}
            title={t('truncate.controls.splitRegex')}
          />
          <TextFieldWithDesc
            value={values.splitSeparator}
            onOwnChange={(val) => updateField('splitSeparator', val)}
            description={t('truncate.controls.splitSeparator')}
          />
          <TextFieldWithDesc
            value={values.joinSeparator}
            onOwnChange={(val) => updateField('joinSeparator', val)}
            description={t('truncate.controls.joinSeparator')}
          />
        </Box>
      )
    },
    {
      title: t('truncate.controls.truncateOptions'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.length}
            onOwnChange={(val) => updateField('length', val)}
            description={t('truncate.controls.itemCount')}
            type="number"
          />
          <SimpleRadio
            onClick={() => updateField('end', true)}
            checked={values.end}
            title={t('truncate.controls.keepFirst')}
          />
          <SimpleRadio
            onClick={() => updateField('end', false)}
            checked={!values.end}
            title={t('truncate.controls.keepLast')}
          />
        </Box>
      )
    }
  ];

  return (
    <ToolContent
      title={title}
      inputComponent={
        <ToolTextInput
          title={t('truncate.controls.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('truncate.controls.resultTitle')}
          value={result}
        />
      }
      initialValues={initialValues}
      getGroups={getGroups}
      validationSchema={validationSchema}
      toolInfo={{
        title: t('truncate.controls.infoTitle'),
        description: t('truncate.controls.infoDescription')
      }}
      exampleCards={getExampleCards(t)}
      input={input}
      setInput={setInput}
      compute={compute}
    />
  );
}
