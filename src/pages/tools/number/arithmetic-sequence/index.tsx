import type { TFunction } from 'i18next';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolTextResult from '@components/result/ToolTextResult';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import { generateArithmeticSequence } from './service';
import * as Yup from 'yup';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { useTranslation } from 'react-i18next';

type InitialValuesType = {
  firstTerm: string;
  commonDifference: string;
  numberOfTerms: string;
  separator: string;
};

const initialValues: InitialValuesType = {
  firstTerm: '1',
  commonDifference: '2',
  numberOfTerms: '10',
  separator: ', '
};

const getExampleCards = (
  t: TFunction<'number'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('arithmeticSequence.examples.1.title'),
    description: t('arithmeticSequence.examples.1.description'),
    sampleOptions: {
      firstTerm: '1',
      commonDifference: '2',
      numberOfTerms: '5',
      separator: ', '
    },
    sampleResult: '1, 3, 5, 7, 9'
  },
  {
    title: t('arithmeticSequence.examples.2.title'),
    description: t('arithmeticSequence.examples.2.description'),
    sampleOptions: {
      firstTerm: '10',
      commonDifference: '-3',
      numberOfTerms: '4',
      separator: ' → '
    },
    sampleResult: '10 → 7 → 4 → 1'
  },
  {
    title: t('arithmeticSequence.examples.3.title'),
    description: t('arithmeticSequence.examples.3.description'),
    sampleOptions: {
      firstTerm: '0.5',
      commonDifference: '0.5',
      numberOfTerms: '6',
      separator: ' '
    },
    sampleResult: '0.5 1 1.5 2 2.5 3'
  }
];

export default function ArithmeticSequence({ title }: ToolComponentProps) {
  const { t } = useTranslation('number');
  const validationSchema = Yup.object({
    firstTerm: Yup.number().required(
      t('arithmeticSequence.controls.firstTermRequired')
    ),
    commonDifference: Yup.number().required(
      t('arithmeticSequence.controls.differenceRequired')
    ),
    numberOfTerms: Yup.number()
      .min(1, t('arithmeticSequence.controls.minTerms'))
      .max(1000, t('arithmeticSequence.controls.maxTerms'))
      .required(t('arithmeticSequence.controls.termsRequired')),
    separator: Yup.string().required(
      t('arithmeticSequence.controls.separatorRequired')
    )
  });

  const [result, setResult] = useState<string>('');

  return (
    <ToolContent
      title={title}
      inputComponent={null}
      resultComponent={
        <ToolTextResult
          title={t('arithmeticSequence.resultTitle')}
          value={result}
        />
      }
      initialValues={initialValues}
      validationSchema={validationSchema}
      exampleCards={getExampleCards(t)}
      toolInfo={{
        title: t('arithmeticSequence.toolInfo.title'),
        description: t('arithmeticSequence.toolInfo.description')
      }}
      getGroups={({ values, updateField }) => [
        {
          title: t('arithmeticSequence.sequenceParameters'),
          component: (
            <Box>
              <TextFieldWithDesc
                description={t('arithmeticSequence.firstTermDescription')}
                value={values.firstTerm}
                onOwnChange={(val) => updateField('firstTerm', val)}
                type="number"
              />
              <TextFieldWithDesc
                description={t(
                  'arithmeticSequence.commonDifferenceDescription'
                )}
                value={values.commonDifference}
                onOwnChange={(val) => updateField('commonDifference', val)}
                type="number"
              />
              <TextFieldWithDesc
                description={t('arithmeticSequence.numberOfTermsDescription')}
                value={values.numberOfTerms}
                onOwnChange={(val) => updateField('numberOfTerms', val)}
                type="number"
              />
            </Box>
          )
        },
        {
          title: t('arithmeticSequence.outputFormat'),
          component: (
            <TextFieldWithDesc
              description={t('arithmeticSequence.separatorDescription')}
              value={values.separator}
              onOwnChange={(val) => updateField('separator', val)}
            />
          )
        }
      ]}
      compute={(values) => {
        const sequence = generateArithmeticSequence(
          Number(values.firstTerm),
          Number(values.commonDifference),
          Number(values.numberOfTerms),
          values.separator
        );
        setResult(sequence);
      }}
    />
  );
}
