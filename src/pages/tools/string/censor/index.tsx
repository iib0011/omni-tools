import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import { useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { censorText } from './service';
import ToolTextInput from '@components/input/ToolTextInput';
import { InitialValuesType } from './types';
import ToolContent from '@components/ToolContent';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import SelectWithDesc from '@components/options/SelectWithDesc';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';

const initialValues: InitialValuesType = {
  wordsToCensor: '',
  censoredBySymbol: true,
  censorSymbol: '█',
  eachLetter: true,
  censorWord: ''
};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('censor.examples.1.title'),
    description: t('censor.examples.1.description'),
    sampleText: t('censor.examples.1.sampleText'),
    sampleResult: t('censor.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues,
      censorWord: t('censor.controls.defaultMask'),
      wordsToCensor: t('censor.examples.1.terms'),
      censorSymbol: '☺',
      eachLetter: false
    }
  },
  {
    title: t('censor.examples.2.title'),
    description: t('censor.examples.2.description'),
    sampleText: t('censor.examples.2.sampleText'),
    sampleResult: t('censor.examples.2.sampleResult'),
    sampleOptions: {
      ...initialValues,
      censorWord: t('censor.controls.defaultMask'),
      wordsToCensor: t('censor.examples.2.terms'),
      eachLetter: true
    }
  },
  {
    title: t('censor.examples.3.title'),
    description: t('censor.examples.3.description'),
    sampleText: t('censor.examples.3.sampleText'),
    sampleResult: t('censor.examples.3.sampleResult'),
    sampleOptions: {
      ...initialValues,
      censoredBySymbol: false,
      wordsToCensor: t('censor.examples.3.terms'),
      censorWord: t('censor.examples.3.censorWord')
    }
  }
];

export default function CensorText({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('string');

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  function compute(initialValues: InitialValuesType, input: string) {
    setResult(censorText(input, initialValues));
  }

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('censor.controls.wordsToCensor'),
      component: (
        <Box>
          <TextFieldWithDesc
            multiline
            rows={3}
            value={values.wordsToCensor}
            onOwnChange={(val) => updateField('wordsToCensor', val)}
            description={t('censor.controls.wordsDescription')}
          />
        </Box>
      )
    },
    {
      title: t('censor.controls.censorMode'),
      component: (
        <Box>
          <SelectWithDesc
            selected={values.censoredBySymbol}
            options={[
              { label: t('censor.controls.bySymbol'), value: true },
              { label: t('censor.controls.byWord'), value: false }
            ]}
            onChange={(value) => updateField('censoredBySymbol', value)}
            description={t('censor.controls.modeDescription')}
          />

          {values.censoredBySymbol && (
            <TextFieldWithDesc
              value={values.censorSymbol}
              onOwnChange={(val) => updateField('censorSymbol', val)}
              description={t('censor.controls.symbolDescription')}
            />
          )}

          {values.censoredBySymbol && (
            <CheckboxWithDesc
              checked={values.eachLetter}
              onChange={(value) => updateField('eachLetter', value)}
              title={t('censor.controls.maskEachLetter')}
              description={t('censor.controls.maskEachDescription')}
            />
          )}

          {!values.censoredBySymbol && (
            <TextFieldWithDesc
              value={values.censorWord}
              onOwnChange={(val) => updateField('censorWord', val)}
              description={t('censor.controls.wordDescription')}
            />
          )}
        </Box>
      )
    }
  ];

  return (
    <ToolContent
      title={title}
      initialValues={{
        ...initialValues,
        censorWord: t('censor.controls.defaultMask')
      }}
      getGroups={getGroups}
      compute={compute}
      input={input}
      setInput={setInput}
      inputComponent={
        <ToolTextInput
          title={t('censor.controls.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('censor.controls.resultTitle')}
          value={result}
        />
      }
      toolInfo={{
        title: t('common.infoTitle', { title }),
        description: longDescription
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
