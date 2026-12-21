import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import { useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { textStatistics } from './service';
import ToolTextInput from '@components/input/ToolTextInput';
import { InitialValuesType } from './types';
import ToolContent from '@components/ToolContent';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { useTranslation } from 'react-i18next';

const initialValues: InitialValuesType = {
  emptyLines: false,
  sentenceDelimiters: '',
  wordDelimiters: '',
  characterCount: false,
  wordCount: false
};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('statistic.examples.1.title'),
    description: t('statistic.examples.1.description'),
    sampleText: t('statistic.examples.1.sampleText'),
    sampleResult: textStatistics(
      t('statistic.examples.1.sampleText'),
      initialValues,
      t
    ),
    sampleOptions: initialValues
  },
  {
    title: t('statistic.examples.2.title'),
    description: t('statistic.examples.2.description'),
    sampleText: t('statistic.examples.2.sampleText'),
    sampleResult: textStatistics(
      t('statistic.examples.2.sampleText'),
      {
        emptyLines: false,
        sentenceDelimiters: '',
        wordDelimiters: '',
        characterCount: true,
        wordCount: false
      },
      t
    ),
    sampleOptions: {
      emptyLines: false,
      sentenceDelimiters: '',
      wordDelimiters: '',
      characterCount: true,
      wordCount: false
    }
  },
  {
    title: t('statistic.examples.3.title'),
    description: t('statistic.examples.3.description'),
    sampleText: t('statistic.examples.3.sampleText'),
    sampleResult: textStatistics(
      t('statistic.examples.3.sampleText'),
      {
        emptyLines: false,
        sentenceDelimiters: '',
        wordDelimiters: '',
        characterCount: true,
        wordCount: true
      },
      t
    ),
    sampleOptions: {
      emptyLines: false,
      sentenceDelimiters: '',
      wordDelimiters: '',
      characterCount: true,
      wordCount: true
    }
  }
];

export default function Truncate({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  function compute(initialValues: InitialValuesType, input: string) {
    setResult(textStatistics(input, initialValues, t));
  }

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('statistic.delimitersOptions'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.sentenceDelimiters}
            onOwnChange={(val) => updateField('sentenceDelimiters', val)}
            placeholder={t('statistic.sentenceDelimitersPlaceholder')}
            description={t('statistic.sentenceDelimitersDescription')}
          />
          <TextFieldWithDesc
            value={values.wordDelimiters}
            onOwnChange={(val) => updateField('wordDelimiters', val)}
            placeholder={t('statistic.wordDelimitersPlaceholder')}
            description={t('statistic.wordDelimitersDescription')}
          />
        </Box>
      )
    },
    {
      title: t('statistic.statisticsOptions'),
      component: (
        <Box>
          <CheckboxWithDesc
            checked={values.wordCount}
            onChange={(value) => updateField('wordCount', value)}
            title={t('statistic.wordFrequencyAnalysis')}
            description={t('statistic.wordFrequencyAnalysisDescription')}
          />
          <CheckboxWithDesc
            checked={values.characterCount}
            onChange={(value) => updateField('characterCount', value)}
            title={t('statistic.characterFrequencyAnalysis')}
            description={t('statistic.characterFrequencyAnalysisDescription')}
          />
          <CheckboxWithDesc
            checked={values.emptyLines}
            onChange={(value) => updateField('emptyLines', value)}
            title={t('statistic.includeEmptyLines')}
            description={t('statistic.includeEmptyLinesDescription')}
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
          title={t('statistic.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('statistic.resultTitle')} value={result} />
      }
      toolInfo={{
        title: t('statistic.toolInfo.title', { title }),
        description: longDescription
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
