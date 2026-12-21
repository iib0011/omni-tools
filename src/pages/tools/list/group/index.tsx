import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { chunkList, SplitOperatorType } from './service';
import SimpleRadio from '@components/options/SimpleRadio';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import { CardExampleType } from '@components/examples/ToolExamples';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { formatNumber } from '../../../../utils/number';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';

const initialValues = {
  splitOperatorType: 'symbol' as SplitOperatorType,
  splitSeparator: ',',
  groupNumber: 2,
  itemSeparator: ',',
  leftWrap: '[',
  rightWrap: ']',
  groupSeparator: '\\n',
  deleteEmptyItems: true,
  padNonFullGroup: false,
  paddingChar: '...'
};

type InitialValuesType = typeof initialValues;

const splitOperators: SplitOperatorType[] = ['symbol', 'regex'];

const getExampleCards = (
  t: TFunction<'list'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('chunk.examples.1.title'),
    description: t('chunk.examples.1.description'),
    sampleText: '2.5 9.33 0 5 2.5 0.66 7.5 0.66 10 5 7.5 9.33',
    sampleResult: `(2.5, 9.33); (0, 5); (2.5, 0.66); (7.5, 0.66); (10, 5); (7.5, 9.33)`,
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: ' ',
      groupNumber: 2,
      itemSeparator: ', ',
      leftWrap: '(',
      rightWrap: ')',
      groupSeparator: '; ',
      deleteEmptyItems: true,
      padNonFullGroup: false,
      paddingChar: 'x'
    }
  },
  {
    title: t('chunk.examples.2.title'),
    description: t('chunk.examples.2.description'),
    sampleText: 'a;b;c;d;e;f;g;h;i;j;k;l;m;n;o;p;q;r;s;t;u;v;w;x;y;z',
    sampleResult:
      '[a,b,c]\n[d,e,f]\n[g,h,i]\n[j,k,l]\n[m,n,o]\n[p,q,r]\n[s,t,u]\n[v,w,x]\n[y,z,_]',
    sampleOptions: {
      splitOperatorType: 'symbol',
      splitSeparator: ';',
      groupNumber: 3,
      itemSeparator: ',',
      leftWrap: '[',
      rightWrap: ']',
      groupSeparator: '\\n',
      deleteEmptyItems: false,
      padNonFullGroup: true,
      paddingChar: '_'
    }
  },
  {
    title: t('chunk.examples.3.title'),
    description: t('chunk.examples.3.description'),
    sampleText: t('chunk.examples.3.sampleText'),
    sampleResult: t('chunk.examples.3.sampleResult'),
    sampleOptions: {
      splitOperatorType: 'regex',
      splitSeparator: '\\s+',
      groupNumber: 3,
      itemSeparator: '\\t',
      leftWrap: '',
      rightWrap: '',
      groupSeparator: '\\n',
      deleteEmptyItems: true,
      padNonFullGroup: false,
      paddingChar: 'x'
    }
  }
];

export default function ChunkList({ title }: ToolComponentProps) {
  const { t } = useTranslation('list');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const compute = (optionsValues: typeof initialValues, input: any) => {
    const {
      splitOperatorType,
      splitSeparator,
      groupNumber,
      itemSeparator,
      leftWrap,
      rightWrap,
      groupSeparator,
      deleteEmptyItems,
      padNonFullGroup,
      paddingChar
    } = optionsValues;

    setResult(
      chunkList(
        splitOperatorType,
        splitSeparator,
        input,
        groupNumber,
        itemSeparator,
        leftWrap,
        rightWrap,
        groupSeparator,
        deleteEmptyItems,
        padNonFullGroup,
        paddingChar
      )
    );
  };

  return (
    <ToolContent
      title={title}
      input={input}
      exampleCards={getExampleCards(t)}
      inputComponent={
        <ToolTextInput
          title={t('chunk.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('chunk.resultTitle')} value={result} />
      }
      initialValues={initialValues}
      getGroups={({ values, updateField }) => [
        {
          title: t('chunk.inputItemSeparator'),
          component: (
            <Box>
              {splitOperators.map((type) => (
                <SimpleRadio
                  key={type}
                  onClick={() => updateField('splitOperatorType', type)}
                  title={t(`chunk.splitOperators.${type}.title`)}
                  description={t(`chunk.splitOperators.${type}.description`)}
                  checked={values.splitOperatorType === type}
                />
              ))}
              <TextFieldWithDesc
                description={t('chunk.splitSeparatorDescription')}
                value={values.splitSeparator}
                onOwnChange={(val) => updateField('splitSeparator', val)}
              />
            </Box>
          )
        },
        {
          title: t('chunk.groupSizeAndSeparators'),
          component: (
            <Box>
              <TextFieldWithDesc
                value={values.groupNumber}
                description={t('chunk.groupNumberDescription')}
                type={'number'}
                onOwnChange={(value) =>
                  updateField('groupNumber', formatNumber(value, 1))
                }
              />
              <TextFieldWithDesc
                value={values.itemSeparator}
                description={t('chunk.itemSeparatorDescription')}
                onOwnChange={(value) => updateField('itemSeparator', value)}
              />
              <TextFieldWithDesc
                value={values.groupSeparator}
                description={t('chunk.groupSeparatorDescription')}
                onOwnChange={(value) => updateField('groupSeparator', value)}
              />
              <TextFieldWithDesc
                value={values.leftWrap}
                description={t('chunk.leftWrapDescription')}
                onOwnChange={(value) => updateField('leftWrap', value)}
              />
              <TextFieldWithDesc
                value={values.rightWrap}
                description={t('chunk.rightWrapDescription')}
                onOwnChange={(value) => updateField('rightWrap', value)}
              />
            </Box>
          )
        },
        {
          title: t('chunk.emptyItemsAndPadding'),
          component: (
            <Box>
              <CheckboxWithDesc
                title={t('chunk.deleteEmptyItems')}
                description={t('chunk.deleteEmptyItemsDescription')}
                checked={values.deleteEmptyItems}
                onChange={(value) => updateField('deleteEmptyItems', value)}
              />
              <CheckboxWithDesc
                title={t('chunk.padNonFullGroups')}
                description={t('chunk.padNonFullGroupsDescription')}
                checked={values.padNonFullGroup}
                onChange={(value) => updateField('padNonFullGroup', value)}
              />
              <TextFieldWithDesc
                value={values.paddingChar}
                description={t('chunk.paddingCharDescription')}
                onOwnChange={(value) => updateField('paddingChar', value)}
              />
            </Box>
          )
        }
      ]}
      compute={compute}
      setInput={setInput}
    />
  );
}
