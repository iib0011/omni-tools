import { Box } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ToolContent from '@components/ToolContent';
import SelectWithDesc from '@components/options/SelectWithDesc';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import ToolTextResult from '@components/result/ToolTextResult';
import { ToolComponentProps } from '@tools/defineTool';
import {
  calculateTransferSeconds,
  formatTransferDuration,
  RATE_UNITS,
  SIZE_UNITS,
  TransferInput
} from './service';

const initialValues: TransferInput = {
  size: '1',
  sizeUnit: 'GB',
  rate: '100',
  rateUnit: 'Mbps'
};

export default function DataTransferTime({ title }: ToolComponentProps) {
  const { t } = useTranslation('time');
  const [result, setResult] = useState('');

  return (
    <ToolContent
      title={title}
      inputComponent={null}
      resultComponent={
        <ToolTextResult title={t('dataTransferTime.result')} value={result} />
      }
      initialValues={initialValues}
      getGroups={({ values, updateField }) => [
        {
          title: t('dataTransferTime.fileSize'),
          component: (
            <Box>
              <TextFieldWithDesc
                type="number"
                inputProps={{ min: 0, step: 'any' }}
                description={t('dataTransferTime.sizeAmount')}
                value={values.size}
                onOwnChange={(value) => updateField('size', value)}
              />
              <SelectWithDesc
                description={t('dataTransferTime.sizeUnit')}
                selected={values.sizeUnit}
                options={Object.keys(SIZE_UNITS).map((unit) => ({
                  value: unit as TransferInput['sizeUnit'],
                  label: unit
                }))}
                onChange={(value) => updateField('sizeUnit', value)}
              />
            </Box>
          )
        },
        {
          title: t('dataTransferTime.transferRate'),
          component: (
            <Box>
              <TextFieldWithDesc
                type="number"
                inputProps={{ min: 0, step: 'any' }}
                description={t('dataTransferTime.rateAmount')}
                value={values.rate}
                onOwnChange={(value) => updateField('rate', value)}
              />
              <SelectWithDesc
                description={t('dataTransferTime.rateUnit')}
                selected={values.rateUnit}
                options={Object.keys(RATE_UNITS).map((unit) => ({
                  value: unit as TransferInput['rateUnit'],
                  label: unit
                }))}
                onChange={(value) => updateField('rateUnit', value)}
              />
            </Box>
          )
        }
      ]}
      compute={(values) => {
        const seconds = calculateTransferSeconds(values);
        setResult(
          seconds === null
            ? t('dataTransferTime.invalidInput')
            : formatTransferDuration(seconds)
        );
      }}
      toolInfo={{
        title: t('dataTransferTime.infoTitle'),
        description: t('dataTransferTime.infoDescription')
      }}
    />
  );
}
