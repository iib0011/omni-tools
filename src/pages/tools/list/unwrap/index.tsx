import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Box } from '@mui/material';
import ToolContent from '@components/ToolContent';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { SplitOperatorType, unwrapList } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { GetGroupsType } from '@components/options/ToolOptions';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import SimpleRadio from '@components/options/SimpleRadio';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import * as Yup from 'yup';

interface InitialValuesType {
  splitOperatorType: SplitOperatorType;
  splitSeparator: string;
  joinSeparator: string;
  deleteEmptyItems: boolean;
  multiLevel: boolean;
  trimItems: boolean;
  left: string;
  right: string;
}

const initialValues: InitialValuesType = {
  splitOperatorType: 'symbol',
  splitSeparator: '\n',
  joinSeparator: '\n',
  deleteEmptyItems: true,
  multiLevel: true,
  trimItems: true,
  left: '',
  right: ''
};

const getExampleCards = (
  t: TFunction<'list'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('unwrap.examples.1.title'),
    description: t('unwrap.examples.1.description'),
    sampleText: t('unwrap.examples.1.sampleText'),
    sampleResult: t('unwrap.examples.1.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: '\n',
      joinSeparator: '\n',
      deleteEmptyItems: true,
      multiLevel: true,
      trimItems: true,
      left: '"',
      right: '"'
    }
  },
  {
    title: t('unwrap.examples.2.title'),
    description: t('unwrap.examples.2.description'),
    sampleText: t('unwrap.examples.2.sampleText'),
    sampleResult: t('unwrap.examples.2.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: '\n',
      joinSeparator: '\n',
      deleteEmptyItems: true,
      multiLevel: true,
      trimItems: true,
      left: '#',
      right: '#'
    }
  },
  {
    title: t('unwrap.examples.3.title'),
    description: t('unwrap.examples.3.description'),
    sampleText: t('unwrap.examples.3.sampleText'),
    sampleResult: t('unwrap.examples.3.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: '\n',
      joinSeparator: ', ',
      deleteEmptyItems: true,
      multiLevel: false,
      trimItems: true,
      left: '[',
      right: ']'
    }
  }
];

export default function Unwrap({ title }: ToolComponentProps) {
  const { t } = useTranslation('list');
  const validationSchema = Yup.object({
    splitSeparator: Yup.string().required(
      t('unwrap.controls.separatorRequired')
    ),
    joinSeparator: Yup.string().required(t('unwrap.controls.joinRequired'))
  });

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: InitialValuesType, input: string) => {
    if (input) {
      try {
        setResult(
          unwrapList(
            optionsValues.splitOperatorType,
            input,
            optionsValues.splitSeparator,
            optionsValues.joinSeparator,
            optionsValues.deleteEmptyItems,
            optionsValues.multiLevel,
            optionsValues.trimItems,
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
      title: t('unwrap.controls.splitOptions'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('splitOperatorType', 'symbol')}
            checked={values.splitOperatorType === 'symbol'}
            title={t('unwrap.controls.splitSymbol')}
          />
          <SimpleRadio
            onClick={() => updateField('splitOperatorType', 'regex')}
            checked={values.splitOperatorType === 'regex'}
            title={t('unwrap.controls.splitRegex')}
          />
          <TextFieldWithDesc
            value={values.splitSeparator}
            onOwnChange={(val) => updateField('splitSeparator', val)}
            description={t('unwrap.controls.splitSeparator')}
          />
          <TextFieldWithDesc
            value={values.joinSeparator}
            onOwnChange={(val) => updateField('joinSeparator', val)}
            description={t('unwrap.controls.joinSeparator')}
          />
        </Box>
      )
    },
    {
      title: t('unwrap.controls.unwrapOptions'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.left}
            onOwnChange={(val) => updateField('left', val)}
            description={t('unwrap.controls.leftCharacters')}
          />
          <TextFieldWithDesc
            value={values.right}
            onOwnChange={(val) => updateField('right', val)}
            description={t('unwrap.controls.rightCharacters')}
          />
          <CheckboxWithDesc
            checked={values.multiLevel}
            onChange={(checked) => updateField('multiLevel', checked)}
            title={t('unwrap.controls.multipleLevels')}
          />
          <CheckboxWithDesc
            checked={values.trimItems}
            onChange={(checked) => updateField('trimItems', checked)}
            title={t('unwrap.controls.trimItems')}
          />
          <CheckboxWithDesc
            checked={values.deleteEmptyItems}
            onChange={(checked) => updateField('deleteEmptyItems', checked)}
            title={t('unwrap.controls.removeEmpty')}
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
          title={t('unwrap.controls.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('unwrap.controls.resultTitle')}
          value={result}
        />
      }
      initialValues={initialValues}
      getGroups={getGroups}
      validationSchema={validationSchema}
      toolInfo={{
        title: t('unwrap.controls.infoTitle'),
        description: t('unwrap.controls.infoDescription')
      }}
      exampleCards={getExampleCards(t)}
      input={input}
      setInput={setInput}
      compute={compute}
    />
  );
}
