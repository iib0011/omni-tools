import type { TFunction } from 'i18next';
import { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolCodeInput from '@components/input/ToolCodeInput';
import ToolCodeResult from '@components/result/ToolCodeResult';
import { convertJsonToXml } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { Box } from '@mui/material';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import SimpleRadio from '@components/options/SimpleRadio';
import { InitialValuesType } from './types';
import { useTranslation } from 'react-i18next';
import { JsonFormat } from 'utils/json';

const initialValues: InitialValuesType = {
  indentationType: 'space',
  addMetaTag: false
};

const getExampleCards = (
  t: TFunction<'json'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('jsonToXml.examples.1.title'),
    description: t('jsonToXml.examples.1.description'),
    sampleText: t('jsonToXml.examples.1.sampleText'),
    sampleResult: t('jsonToXml.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues
    }
  }
];

export default function JsonToXml({ title }: ToolComponentProps) {
  const { t } = useTranslation('json');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [inputFormat, setInputFormat] = useState<JsonFormat>('json');

  const compute = (values: InitialValuesType, input: string) => {
    if (input) {
      try {
        const { result, inputFormat } = convertJsonToXml(input, values);
        setResult(result);
        setInputFormat(inputFormat);
      } catch (error) {
        setResult(
          `${error instanceof Error ? error.message : 'Invalid Json format'}`
        );
      }
    }
  };

  return (
    <ToolContent
      title={title}
      input={input}
      setInput={setInput}
      initialValues={initialValues}
      compute={compute}
      exampleCards={getExampleCards(t)}
      inputComponent={
        <ToolCodeInput
          title={t('jsonToXml.inputTitle')}
          value={input}
          onChange={setInput}
          language={inputFormat}
        />
      }
      resultComponent={
        <ToolCodeResult
          title={t('jsonToXml.outputTitle')}
          value={result}
          language={'xml'}
        />
      }
      getGroups={({ values, updateField }) => [
        {
          title: t('jsonToXml.controls.indentation'),
          component: (
            <Box>
              <SimpleRadio
                checked={values.indentationType === 'space'}
                title={t('jsonToXml.options.useSpaceTitle')}
                description={t('jsonToXml.options.useSpaceDesc')}
                onClick={() => updateField('indentationType', 'space')}
              />
              <SimpleRadio
                checked={values.indentationType === 'tab'}
                title={t('jsonToXml.options.useTabTitle')}
                description={t('jsonToXml.options.useTabDesc')}
                onClick={() => updateField('indentationType', 'tab')}
              />
              <SimpleRadio
                checked={values.indentationType === 'none'}
                title={t('jsonToXml.options.noIdentTitle')}
                description={t('jsonToXml.options.noIdentDesc')}
                onClick={() => updateField('indentationType', 'none')}
              />
            </Box>
          )
        },
        {
          title: t('jsonToXml.options.metaInfoTitle'),
          component: (
            <Box>
              <CheckboxWithDesc
                checked={values.addMetaTag}
                onChange={(value) => updateField('addMetaTag', value)}
                title={t('jsonToXml.options.addMetaTagTitle')}
                description={t('jsonToXml.options.addMetaTagDesc')}
              />
            </Box>
          )
        }
      ]}
    />
  );
}
