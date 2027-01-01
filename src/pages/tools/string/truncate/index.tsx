import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import { useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { truncateText } from './service';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import ToolTextInput from '@components/input/ToolTextInput';
import { initialValues, InitialValuesType } from './initialValues';
import ToolContent from '@components/ToolContent';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import SimpleRadio from '@components/options/SimpleRadio';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { useTranslation } from 'react-i18next';

const getExampleCards = (
  t: TFunction<'string'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('truncate.examples.1.title'),
    description: t('truncate.examples.1.description'),
    sampleText: t('truncate.examples.1.sampleText'),
    sampleResult: t('truncate.examples.1.sampleResult'),
    sampleOptions: {
      ...initialValues,
      textToTruncate: t('truncate.examples.1.sampleText'),
      maxLength: '20',
      truncationSide: 'right',
      addIndicator: true,
      indicator: '...'
    }
  },
  {
    title: t('truncate.examples.2.title'),
    description: t('truncate.examples.2.description'),
    sampleText: t('truncate.examples.2.sampleText'),
    sampleResult: t('truncate.examples.2.sampleResult'),
    sampleOptions: {
      ...initialValues,
      textToTruncate: t('truncate.examples.2.sampleText'),
      maxLength: '40',
      truncationSide: 'left',
      addIndicator: true,
      indicator: '...'
    }
  },
  {
    title: t('truncate.examples.3.title'),
    description: t('truncate.examples.3.description'),
    sampleText: t('truncate.examples.3.sampleText'),
    sampleResult: t('truncate.examples.3.sampleResult'),
    sampleOptions: {
      ...initialValues,
      textToTruncate: t('truncate.examples.3.sampleText'),
      maxLength: '50',
      lineByLine: true,
      addIndicator: true,
      indicator: '...'
    }
  }
];

export default function Truncate({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  function compute(optionsValues: InitialValuesType, input: string) {
    setResult(truncateText(optionsValues, input));
  }

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('truncate.truncationSide'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('truncationSide', 'right')}
            checked={values.truncationSide === 'right'}
            title={t('truncate.rightSideTruncation')}
            description={t('truncate.rightSideDescription')}
          />
          <SimpleRadio
            onClick={() => updateField('truncationSide', 'left')}
            checked={values.truncationSide === 'left'}
            title={t('truncate.leftSideTruncation')}
            description={t('truncate.leftSideDescription')}
          />
        </Box>
      )
    },
    {
      title: t('truncate.lengthAndLines'),
      component: (
        <Box>
          <TextFieldWithDesc
            description={t('truncate.maxLengthDescription')}
            placeholder={t('truncate.numberPlaceholder')}
            value={values.maxLength}
            onOwnChange={(val) => updateField('maxLength', val)}
            type={'number'}
          />
          <CheckboxWithDesc
            onChange={(val) => updateField('lineByLine', val)}
            checked={values.lineByLine}
            title={t('truncate.lineByLineTruncating')}
            description={t('truncate.lineByLineDescription')}
          />
        </Box>
      )
    },
    {
      title: t('truncate.suffixAndAffix'),
      component: (
        <Box>
          <CheckboxWithDesc
            onChange={(val) => updateField('addIndicator', val)}
            checked={values.addIndicator}
            title={t('truncate.addTruncationIndicator')}
            description={''}
          />
          <TextFieldWithDesc
            description={t('truncate.indicatorDescription')}
            placeholder={t('truncate.charactersPlaceholder')}
            value={values.indicator}
            onOwnChange={(val) => updateField('indicator', val)}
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
          title={t('truncate.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('truncate.resultTitle')} value={result} />
      }
      toolInfo={{
        title: t('truncate.toolInfo.title'),
        description: t('truncate.toolInfo.description')
      }}
      exampleCards={getExampleCards(t)}
    />
  );
}
