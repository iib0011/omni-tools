import type { TFunction } from 'i18next';
import React, { useState } from 'react';
import ToolCodeInput from '@components/input/ToolCodeInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { CardExampleType } from '@components/examples/ToolExamples';
import { validateJson } from './service';
import { ToolComponentProps } from '@tools/defineTool';
import ToolContent from '@components/ToolContent';
import { useTranslation } from 'react-i18next';
import { JsonFormat } from '@utils/json';

const getExampleCards = (t: TFunction<'json'>): CardExampleType<{}>[] => [
  {
    title: t('validateJson.examples.1.title'),
    description: t('validateJson.examples.1.description'),
    sampleText: t('validateJson.examples.1.sampleText'),
    sampleResult: t('validateJson.examples.1.sampleResult'),
    sampleOptions: {}
  },
  {
    title: t('validateJson.examples.2.title'),
    description: t('validateJson.examples.2.description'),
    sampleText: t('validateJson.examples.2.sampleText'),
    sampleResult: t('validateJson.examples.2.sampleResult'),
    sampleOptions: {}
  },
  {
    title: t('validateJson.examples.3.title'),
    description: t('validateJson.examples.3.description'),
    sampleText: t('validateJson.examples.3.sampleText'),
    sampleResult: t('validateJson.examples.3.sampleResult'),
    sampleOptions: {}
  }
];

export default function ValidateJson({ title }: ToolComponentProps) {
  const { t } = useTranslation('json');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [format, setFormat] = useState<JsonFormat | undefined>('json');

  const compute = (options: any, input: string) => {
    if (input) {
      const { valid, error, format } = validateJson(input);

      if (valid) {
        setResult(t('validateJson.validJson'));
        setFormat(format);
      } else {
        const reason = /,\s*}\s*$/.test(input)
          ? t('validateJson.trailingComma')
          : /\{\s*[a-zA-Z_]\w*\s*:/.test(input)
            ? t('validateJson.missingQuotes')
            : error;
        setResult(t('validateJson.invalidJson', { error: reason }));
      }
    }
  };

  return (
    <ToolContent
      title={title}
      inputComponent={
        <ToolCodeInput
          title={t('validateJson.inputTitle')}
          value={input}
          onChange={setInput}
          language={format ? format : 'json'}
        />
      }
      resultComponent={
        <ToolTextResult title={t('validateJson.resultTitle')} value={result} />
      }
      initialValues={{}}
      getGroups={null}
      toolInfo={{
        title: t('validateJson.toolInfo.title'),
        description: t('validateJson.toolInfo.description')
      }}
      exampleCards={getExampleCards(t)}
      input={input}
      setInput={setInput}
      compute={compute}
    />
  );
}
