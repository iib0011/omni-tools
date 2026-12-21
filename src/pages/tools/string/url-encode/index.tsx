import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import { useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { encodeString } from './service';
import ToolTextInput from '@components/input/ToolTextInput';
import { InitialValuesType } from './types';
import ToolContent from '@components/ToolContent';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { useTranslation } from 'react-i18next';

const initialValues: InitialValuesType = {
  nonSpecialChar: false
};

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('urlEncode.examples.1.title'),
    description: t('urlEncode.examples.1.description'),
    sampleText: 'https://omnitools.app/',
    sampleResult: 'https%3A%2F%2Fomnitools.app%2F',
    sampleOptions: initialValues
  },
  {
    title: t('urlEncode.examples.2.title'),
    description: t('urlEncode.examples.2.description'),
    sampleText: t('urlEncode.examples.2.sampleText'),
    sampleResult: t('urlEncode.examples.2.sampleResult'),
    sampleOptions: {
      nonSpecialChar: true
    }
  }
];

export default function EncodeString({
  title,
  longDescription
}: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  function compute(initialValues: InitialValuesType, input: string) {
    setResult(encodeString(input, initialValues));
  }

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('urlEncode.encodingOption.title'),
      component: (
        <Box>
          <CheckboxWithDesc
            checked={values.nonSpecialChar}
            onChange={(value) => updateField('nonSpecialChar', value)}
            title={t('urlEncode.encodingOption.nonSpecialCharPlaceholder')}
            description={t(
              'urlEncode.encodingOption.nonSpecialCharDescription'
            )}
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
          title={t('urlEncode.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('urlEncode.resultTitle')} value={result} />
      }
      toolInfo={{
        title: t('urlEncode.toolInfo.title', { title }),
        description: longDescription
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
