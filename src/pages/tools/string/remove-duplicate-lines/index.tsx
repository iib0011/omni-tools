import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import React, { useRef, useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import SimpleRadio from '@components/options/SimpleRadio';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import ToolExamples, {
  CardExampleType
} from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { FormikProps } from 'formik';
import removeDuplicateLines, {
  DuplicateRemovalMode,
  DuplicateRemoverOptions,
  NewlineOption
} from './service';
import ToolContent from '@components/ToolContent';

// Initial values for our form
const initialValues: DuplicateRemoverOptions = {
  mode: 'all',
  newlines: 'filter',
  sortLines: false,
  trimTextLines: false
};

// Operation mode options

// Newlines options

// Example cards for demonstration
const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<typeof initialValues>[] => [
  {
    title: t('removeDuplicateLines.examples.1.title'),
    description: t('removeDuplicateLines.examples.1.description'),
    sampleText: t('removeDuplicateLines.examples.1.sampleText'),
    sampleResult: t('removeDuplicateLines.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues,
      mode: 'all',
      newlines: 'filter',
      sortLines: false,
      trimTextLines: false
    }
  },
  {
    title: t('removeDuplicateLines.examples.2.title'),
    description: t('removeDuplicateLines.examples.2.description'),
    sampleText: t('removeDuplicateLines.examples.2.sampleText'),
    sampleResult: t('removeDuplicateLines.examples.2.sampleResult'),
    sampleOptions: {
      ...initialValues,
      mode: 'consecutive',
      newlines: 'filter',
      sortLines: false,
      trimTextLines: false
    }
  },
  {
    title: t('removeDuplicateLines.examples.3.title'),
    description: t('removeDuplicateLines.examples.3.description'),
    sampleText: t('removeDuplicateLines.examples.3.sampleText'),
    sampleResult: t('removeDuplicateLines.examples.3.sampleResult'),
    sampleOptions: {
      ...initialValues,
      mode: 'unique',
      newlines: 'filter',
      sortLines: false,
      trimTextLines: false
    }
  },
  {
    title: t('removeDuplicateLines.examples.4.title'),
    description: t('removeDuplicateLines.examples.4.description'),
    sampleText: t('removeDuplicateLines.examples.4.sampleText'),
    sampleResult: t('removeDuplicateLines.examples.4.sampleResult'),
    sampleOptions: {
      ...initialValues,
      mode: 'all',
      newlines: 'filter',
      sortLines: true,
      trimTextLines: true
    }
  }
];

export default function RemoveDuplicateLines({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const operationModes = [
    {
      title: t('removeDuplicateLines.controls.removeAll'),
      description: t('removeDuplicateLines.controls.removeAllDescription'),
      value: 'all' as DuplicateRemovalMode
    },
    {
      title: t('removeDuplicateLines.controls.removeConsecutive'),
      description: t(
        'removeDuplicateLines.controls.removeConsecutiveDescription'
      ),
      value: 'consecutive' as DuplicateRemovalMode
    },
    {
      title: t('removeDuplicateLines.controls.uniqueOnly'),
      description: t('removeDuplicateLines.controls.uniqueOnlyDescription'),
      value: 'unique' as DuplicateRemovalMode
    }
  ];
  const newlineOptions = [
    {
      title: t('removeDuplicateLines.controls.preserveEmpty'),
      description: t('removeDuplicateLines.controls.preserveEmptyDescription'),
      value: 'preserve' as NewlineOption
    },
    {
      title: t('removeDuplicateLines.controls.filterEmpty'),
      description: t('removeDuplicateLines.controls.filterEmptyDescription'),
      value: 'filter' as NewlineOption
    },
    {
      title: t('removeDuplicateLines.controls.deleteEmpty'),
      description: t('removeDuplicateLines.controls.deleteEmptyDescription'),
      value: 'delete' as NewlineOption
    }
  ];

  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const computeExternal = (
    optionsValues: typeof initialValues,
    inputText: string
  ) => {
    setResult(removeDuplicateLines(inputText, optionsValues));
  };

  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={<ToolTextInput value={input} onChange={setInput} />}
      resultComponent={
        <ToolTextResult
          title={t('removeDuplicateLines.controls.resultTitle')}
          value={result}
        />
      }
      initialValues={initialValues}
      getGroups={({ values, updateField }) => [
        {
          title: t('removeDuplicateLines.controls.operationMode'),
          component: operationModes.map(({ title, description, value }) => (
            <SimpleRadio
              key={value}
              checked={value === values.mode}
              title={title}
              description={description}
              onClick={() => updateField('mode', value)}
            />
          ))
        },
        {
          title: t('removeDuplicateLines.controls.whitespace'),
          component: [
            ...newlineOptions.map(({ title, description, value }) => (
              <SimpleRadio
                key={value}
                checked={value === values.newlines}
                title={title}
                description={description}
                onClick={() => updateField('newlines', value)}
              />
            )),
            <CheckboxWithDesc
              key="trimTextLines"
              checked={values.trimTextLines}
              title={t('removeDuplicateLines.controls.trim')}
              description={t('removeDuplicateLines.controls.trimDescription')}
              onChange={(checked) => updateField('trimTextLines', checked)}
            />
          ]
        },
        {
          title: t('removeDuplicateLines.controls.sortOptions'),
          component: [
            <CheckboxWithDesc
              key="sortLines"
              checked={values.sortLines}
              title={t('removeDuplicateLines.controls.sort')}
              description={t('removeDuplicateLines.controls.sortDescription')}
              onChange={(checked) => updateField('sortLines', checked)}
            />
          ]
        }
      ]}
      compute={computeExternal}
      setInput={setInput}
      exampleCards={getExampleCards(t)}
    />
  );
}
