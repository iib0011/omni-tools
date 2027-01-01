import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import { useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { replaceText } from './service';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import ToolTextInput from '@components/input/ToolTextInput';
import SimpleRadio from '@components/options/SimpleRadio';
import { initialValues, InitialValuesType } from './initialValues';
import ToolContent from '@components/ToolContent';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('textReplacer.examples.1.title'),
    description: t('textReplacer.examples.1.description'),
    sampleText: t('textReplacer.examples.1.sampleText'),
    sampleResult: t('textReplacer.examples.1.sampleResult'),
    sampleOptions: {
      textToReplace: t('textReplacer.examples.1.sampleText'),
      searchValue: t('textReplacer.examples.1.searchValue'),
      searchRegexp: '',
      replaceValue: t('textReplacer.examples.1.replaceValue'),
      mode: 'text'
    }
  },
  {
    title: t('textReplacer.examples.2.title'),
    description: t('textReplacer.examples.2.description'),
    sampleText: t('textReplacer.examples.2.sampleText'),
    sampleResult: t('textReplacer.examples.2.sampleResult'),
    sampleOptions: {
      textToReplace: t('textReplacer.examples.2.sampleText'),
      searchValue: '',
      searchRegexp: '/\\d+/g',
      replaceValue: '*',
      mode: 'regexp'
    }
  },
  {
    title: t('textReplacer.examples.3.title'),
    description: t('textReplacer.examples.3.description'),
    sampleText: t('textReplacer.examples.3.sampleText'),
    sampleResult: t('textReplacer.examples.3.sampleResult'),
    sampleOptions: {
      textToReplace: t('textReplacer.examples.3.sampleText'),
      searchValue: '',
      searchRegexp: '/\\d{4}-\\d{2}-\\d{2}/g',
      replaceValue: t('textReplacer.examples.3.replaceValue'),
      mode: 'regexp'
    }
  }
];

export default function Replacer({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  function compute(optionsValues: InitialValuesType, input: string) {
    setResult(replaceText(optionsValues, input));
  }

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('textReplacer.searchText'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('mode', 'text')}
            checked={values.mode === 'text'}
            title={t('textReplacer.findPatternInText')}
          />
          <TextFieldWithDesc
            description={t('textReplacer.searchPatternDescription')}
            value={values.searchValue}
            onOwnChange={(val) => updateField('searchValue', val)}
            type={'text'}
          />
          <SimpleRadio
            onClick={() => updateField('mode', 'regexp')}
            checked={values.mode === 'regexp'}
            title={t('textReplacer.findPatternUsingRegexp')}
          />
          <TextFieldWithDesc
            description={t('textReplacer.regexpDescription')}
            value={values.searchRegexp}
            onOwnChange={(val) => updateField('searchRegexp', val)}
            type={'text'}
          />
        </Box>
      )
    },
    {
      title: t('textReplacer.replaceText'),
      component: (
        <Box>
          <TextFieldWithDesc
            description={t('textReplacer.replacePatternDescription')}
            placeholder={t('textReplacer.newTextPlaceholder')}
            value={values.replaceValue}
            onOwnChange={(val) => updateField('replaceValue', val)}
            type={'text'}
          />
        </Box>
      )
    }
  ];

  return (
    <ToolContent
      title={title}
      initialValues={initialValues}
      getGroups={getGroups}
      compute={compute}
      input={input}
      setInput={setInput}
      inputComponent={
        <ToolTextInput
          title={t('textReplacer.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('textReplacer.resultTitle')} value={result} />
      }
      toolInfo={{
        title: t('textReplacer.toolInfo.title'),
        description: t('textReplacer.toolInfo.description')
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
