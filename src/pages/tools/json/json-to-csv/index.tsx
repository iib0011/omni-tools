import type { TFunction } from 'i18next';
import { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolCodeInput from '@components/input/ToolCodeInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { convertJsonToCsv } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { Box } from '@mui/material';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import SimpleRadio from '@components/options/SimpleRadio';
import { InitialValuesType } from './types';
import { useTranslation } from 'react-i18next';
import { JsonFormat } from 'utils/json';

const initialValues: InitialValuesType = {
  delimiter: ',',
  includeHeaders: true,
  quoteStrings: 'auto'
};

const getExampleCards = (
  t: TFunction<'json'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('jsonToCsv.examples.1.title'),
    description: t('jsonToCsv.examples.1.description'),
    sampleText: t('jsonToCsv.examples.1.sampleText'),
    sampleResult: t('jsonToCsv.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues
    }
  },
  {
    title: t('jsonToCsv.examples.2.title'),
    description: t('jsonToCsv.examples.2.description'),
    sampleText: t('jsonToCsv.examples.2.sampleText'),
    sampleResult: t('jsonToCsv.examples.2.sampleResult'),
    sampleOptions: {
      ...initialValues
    }
  },
  {
    title: t('jsonToCsv.examples.3.title'),
    description: t('jsonToCsv.examples.3.description'),
    sampleText: t('jsonToCsv.examples.3.sampleText'),
    sampleResult: t('jsonToCsv.examples.3.sampleResult'),
    sampleOptions: {
      ...initialValues
    }
  }
];

export default function JsonToCsv({ title }: ToolComponentProps) {
  const { t } = useTranslation('json');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [inputFormat, setInputFormat] = useState<JsonFormat>('json');

  const compute = (values: InitialValuesType, input: string) => {
    if (input) {
      try {
        const { result, inputFormat } = convertJsonToCsv(input, values);
        setResult(result);
        setInputFormat(inputFormat);
      } catch (error) {
        setResult(
          ` ${error instanceof Error ? error.message : 'Invalid JSON format'}`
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
          title={t('jsonToCsv.inputTitle')}
          value={input}
          onChange={setInput}
          language={inputFormat}
        />
      }
      resultComponent={
        <ToolTextResult
          title={t('jsonToCsv.outputTitle')}
          value={result}
          extension={'csv'}
        />
      }
      getGroups={({ values, updateField }) => [
        {
          title: t('jsonToCsv.delimiterOption'),
          component: (
            <Box>
              <TextFieldWithDesc
                description={t('jsonToCsv.options.delimiter')}
                value={values.delimiter}
                onOwnChange={(val) => updateField('delimiter', val)}
              />
            </Box>
          )
        },
        {
          title: t('jsonToCsv.quotingOption'),
          component: (
            <Box>
              <SimpleRadio
                checked={values.quoteStrings === 'auto'}
                title={t('jsonToCsv.options.autoQuote.label')}
                description={t('jsonToCsv.options.autoQuote.description')}
                onClick={() => updateField('quoteStrings', 'auto')}
              />
              <SimpleRadio
                checked={values.quoteStrings === 'always'}
                title={t('jsonToCsv.options.alwaysQuote.label')}
                description={t('jsonToCsv.options.alwaysQuote.description')}
                onClick={() => updateField('quoteStrings', 'always')}
              />
            </Box>
          )
        },
        {
          title: t('jsonToCsv.headerOption'),
          component: (
            <Box>
              <CheckboxWithDesc
                checked={values.includeHeaders}
                onChange={(value) => updateField('includeHeaders', value)}
                title={t('jsonToCsv.options.header.label')}
                description={t('jsonToCsv.options.header.description')}
              />
            </Box>
          )
        }
      ]}
    />
  );
}
