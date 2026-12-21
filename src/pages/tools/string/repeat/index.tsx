import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import { useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { repeatText } from './service';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import ToolTextInput from '@components/input/ToolTextInput';
import { initialValues, InitialValuesType } from './initialValues';
import ToolContent from '@components/ToolContent';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('repeat.examples.1.title'),
    description: t('repeat.examples.1.description'),
    sampleText: t('repeat.examples.1.sampleText'),
    sampleResult: t('repeat.examples.1.sampleResult'),
    sampleOptions: {
      textToRepeat: t('repeat.examples.1.sampleText'),
      repeatAmount: '5',
      delimiter: ''
    }
  },
  {
    title: t('repeat.examples.2.title'),
    description: t('repeat.examples.2.description'),
    sampleText: t('repeat.examples.2.sampleText'),
    sampleResult: t('repeat.examples.2.sampleResult'),
    sampleOptions: {
      textToRepeat: t('repeat.examples.2.sampleText'),
      repeatAmount: '3',
      delimiter: ', '
    }
  },
  {
    title: t('repeat.examples.3.title'),
    description: t('repeat.examples.3.description'),
    sampleText: '42',
    sampleResult: '42 42 42 42',
    sampleOptions: {
      textToRepeat: '42',
      repeatAmount: '4',
      delimiter: ' '
    }
  }
];

export default function Replacer({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  function compute(optionsValues: InitialValuesType, input: string) {
    setResult(repeatText(optionsValues, input));
  }

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('repeat.textRepetitions'),
      component: (
        <Box>
          <TextFieldWithDesc
            description={t('repeat.repeatAmountDescription')}
            placeholder={t('repeat.numberPlaceholder')}
            value={values.repeatAmount}
            onOwnChange={(val) => updateField('repeatAmount', val)}
            type={'number'}
          />
        </Box>
      )
    },
    {
      title: t('repeat.repetitionsDelimiter'),
      component: (
        <Box>
          <TextFieldWithDesc
            description={t('repeat.delimiterDescription')}
            placeholder={t('repeat.delimiterPlaceholder')}
            value={values.delimiter}
            onOwnChange={(val) => updateField('delimiter', val)}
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
          title={t('repeat.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('repeat.resultTitle')} value={result} />
      }
      toolInfo={{
        title: t('repeat.toolInfo.title'),
        description: t('repeat.toolInfo.description')
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
