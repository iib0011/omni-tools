import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import { useState } from 'react';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { CardExampleType } from '@components/examples/ToolExamples';
import { unicode } from './service';
import { InitialValuesType } from './types';
import SimpleRadio from '@components/options/SimpleRadio';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { useTranslation } from 'react-i18next';

const initialValues: InitialValuesType = {
  mode: 'encode',
  uppercase: false
};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('unicode.examples.1.title'),
    description: t('unicode.examples.1.description'),
    sampleText: t('unicode.examples.1.sampleText'),
    sampleResult: t('unicode.examples.1.sampleResult'),
    sampleOptions: {
      mode: 'encode',
      uppercase: false
    }
  },
  {
    title: t('unicode.examples.2.title'),
    description: t('unicode.examples.2.description'),
    sampleText: t('unicode.examples.2.sampleText'),
    sampleResult: t('unicode.examples.2.sampleResult'),
    sampleOptions: {
      mode: 'encode',
      uppercase: true
    }
  },
  {
    title: t('unicode.examples.3.title'),
    description: t('unicode.examples.3.description'),
    sampleText: t('unicode.examples.3.sampleText'),
    sampleResult: t('unicode.examples.3.sampleResult'),
    sampleOptions: {
      mode: 'decode',
      uppercase: false
    }
  }
];
export default function Unicode({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (values: InitialValuesType, input: string) => {
    setResult(unicode(input, values));
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('unicode.optionsTitle'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('mode', 'encode')}
            checked={values.mode === 'encode'}
            title={t('unicode.encode')}
          />
          <SimpleRadio
            onClick={() => updateField('mode', 'decode')}
            checked={values.mode === 'decode'}
            title={t('unicode.decode')}
          />
        </Box>
      )
    },
    {
      title: t('unicode.caseOptionsTitle'),
      component: (
        <Box>
          <CheckboxWithDesc
            checked={values.uppercase}
            onChange={(value) => updateField('uppercase', value)}
            title={t('unicode.uppercase')}
          />
        </Box>
      )
    }
  ];
  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={
        <ToolTextInput
          value={input}
          onChange={setInput}
          title={t('unicode.inputTitle')}
        />
      }
      resultComponent={
        <ToolTextResult value={result} title={t('unicode.resultTitle')} />
      }
      initialValues={initialValues}
      exampleCards={getExampleCards(t)}
      getGroups={getGroups}
      setInput={setInput}
      compute={compute}
      toolInfo={{
        title: t('unicode.toolInfo.title'),
        description: t('unicode.toolInfo.description')
      }}
    />
  );
}
