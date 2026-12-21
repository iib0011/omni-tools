import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import { Box } from '@mui/material';
import ToolContent from '@components/ToolContent';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { SplitOperatorType, wrapList } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { GetGroupsType } from '@components/options/ToolOptions';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import SimpleRadio from '@components/options/SimpleRadio';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';

interface InitialValuesType {
  splitOperatorType: SplitOperatorType;
  splitSeparator: string;
  joinSeparator: string;
  deleteEmptyItems: boolean;
  left: string;
  right: string;
}

const initialValues: InitialValuesType = {
  splitOperatorType: 'symbol',
  splitSeparator: ',',
  joinSeparator: ',',
  deleteEmptyItems: true,
  left: '"',
  right: '"'
};

const getExampleCards = (
  t: TFunction<'list'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('wrap.examples.1.title'),
    description: t('wrap.examples.1.description'),
    sampleText: t('wrap.examples.1.sampleText'),
    sampleResult: t('wrap.examples.1.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: ',',
      joinSeparator: ',',
      deleteEmptyItems: true,
      left: '"',
      right: '"'
    }
  },
  {
    title: t('wrap.examples.2.title'),
    description: t('wrap.examples.2.description'),
    sampleText: t('wrap.examples.2.sampleText'),
    sampleResult: t('wrap.examples.2.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: ',',
      joinSeparator: ',',
      deleteEmptyItems: true,
      left: '[',
      right: ']'
    }
  },
  {
    title: t('wrap.examples.3.title'),
    description: t('wrap.examples.3.description'),
    sampleText: t('wrap.examples.3.sampleText'),
    sampleResult: t('wrap.examples.3.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: ',',
      joinSeparator: ',',
      deleteEmptyItems: true,
      left: t('wrap.examples.3.left'),
      right: t('wrap.examples.3.right')
    }
  }
];

export default function Wrap({ title }: ToolComponentProps) {
  const { t } = useTranslation('list');
  const validationSchema = Yup.object({
    splitSeparator: Yup.string().required(t('wrap.controls.separatorRequired')),
    joinSeparator: Yup.string().required(t('wrap.controls.joinRequired'))
  });

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: InitialValuesType, input: string) => {
    if (input) {
      try {
        setResult(
          wrapList(
            optionsValues.splitOperatorType,
            input,
            optionsValues.splitSeparator,
            optionsValues.joinSeparator,
            optionsValues.deleteEmptyItems,
            optionsValues.left,
            optionsValues.right
          )
        );
      } catch (error) {
        if (error instanceof Error) {
          setResult(t('common.error', { message: error.message }));
        } else {
          setResult(t('common.unknown'));
        }
      }
    }
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('wrap.splitOptions'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('splitOperatorType', 'symbol')}
            checked={values.splitOperatorType === 'symbol'}
            title={t('wrap.splitBySymbol')}
          />
          <SimpleRadio
            onClick={() => updateField('splitOperatorType', 'regex')}
            checked={values.splitOperatorType === 'regex'}
            title={t('wrap.splitByRegex')}
          />
          <TextFieldWithDesc
            value={values.splitSeparator}
            onOwnChange={(val) => updateField('splitSeparator', val)}
            description={t('wrap.splitSeparatorDescription')}
          />
          <TextFieldWithDesc
            value={values.joinSeparator}
            onOwnChange={(val) => updateField('joinSeparator', val)}
            description={t('wrap.joinSeparatorDescription')}
          />
          <CheckboxWithDesc
            checked={values.deleteEmptyItems}
            onChange={(checked) => updateField('deleteEmptyItems', checked)}
            title={t('wrap.removeEmptyItems')}
          />
        </Box>
      )
    },
    {
      title: t('wrap.wrapOptions'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.left}
            onOwnChange={(val) => updateField('left', val)}
            description={t('wrap.leftTextDescription')}
          />
          <TextFieldWithDesc
            value={values.right}
            onOwnChange={(val) => updateField('right', val)}
            description={t('wrap.rightTextDescription')}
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
          title={t('wrap.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('wrap.resultTitle')} value={result} />
      }
      initialValues={initialValues}
      getGroups={getGroups}
      validationSchema={validationSchema}
      toolInfo={{
        title: t('wrap.toolInfo.title'),
        description: t('wrap.toolInfo.description')
      }}
      exampleCards={getExampleCards(t)}
      input={input}
      setInput={setInput}
      compute={compute}
    />
  );
}
