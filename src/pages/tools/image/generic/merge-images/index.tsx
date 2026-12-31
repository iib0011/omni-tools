import { Box, Typography } from '@mui/material';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ToolContent from '@components/ToolContent';
import ToolMultipleImageInput, {
  MultiImageInput
} from '@components/input/ToolMultipleImageInput';
import ColorSelector from '@components/options/ColorSelector';
import SimpleRadio from '@components/options/SimpleRadio';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import { GetGroupsType } from '@components/options/ToolOptions';
import ToolFileResult from '@components/result/ToolFileResult';
import { ToolComponentProps } from '@tools/defineTool';
import {
  mergeImages,
  MergeTooLargeError,
  UnreadableImageError
} from './service';
import { InitialValuesType } from './types';

const initialValues: InitialValuesType = {
  direction: 'horizontal',
  borderSize: '10',
  borderColor: '#ffffff'
};

const isValidBorderSize = (value: string): boolean =>
  /^\d+$/.test(value) && Number(value) <= 500;

const isValidBorderColor = (value: string): boolean =>
  /^#[0-9a-f]{6}$/i.test(value);

export default function MergeImages({ title }: ToolComponentProps) {
  const { t } = useTranslation('image');
  const [input, setInput] = useState<MultiImageInput[]>([]);
  const [result, setResult] = useState<File | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const latestRun = useRef(0);

  const compute = async (
    values: InitialValuesType,
    images: MultiImageInput[]
  ) => {
    // Anything still running belongs to older choices and is ignored
    latestRun.current += 1;
    const run = latestRun.current;

    setResult(null);
    setError(null);

    if (
      images.length < 2 ||
      !isValidBorderSize(values.borderSize) ||
      !isValidBorderColor(values.borderColor)
    ) {
      setIsProcessing(false);
      return;
    }

    setIsProcessing(true);
    try {
      const merged = await mergeImages(
        images.map(({ file }) => file),
        {
          direction: values.direction,
          borderSize: Number(values.borderSize),
          borderColor: values.borderColor
        }
      );
      if (run === latestRun.current) setResult(merged);
    } catch (exception) {
      if (run === latestRun.current) {
        setError(exception ?? new Error('Unknown error'));
      }
    } finally {
      if (run === latestRun.current) setIsProcessing(false);
    }
  };

  const getMessage = (): string | null => {
    if (input.length < 2) return t('mergeImages.messages.needTwo');
    if (!error) return null;
    if (error instanceof UnreadableImageError) {
      return t('mergeImages.messages.unreadable', {
        fileName: error.fileName
      });
    }
    if (error instanceof MergeTooLargeError) {
      return t('mergeImages.messages.tooLarge', {
        width: error.width,
        height: error.height
      });
    }
    return t('mergeImages.messages.failed');
  };

  const message = getMessage();

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('mergeImages.layout.title'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('direction', 'horizontal')}
            checked={values.direction === 'horizontal'}
            title={t('mergeImages.layout.sideBySide')}
            description={t('mergeImages.layout.sideBySideDescription')}
          />
          <SimpleRadio
            onClick={() => updateField('direction', 'vertical')}
            checked={values.direction === 'vertical'}
            title={t('mergeImages.layout.stacked')}
            description={t('mergeImages.layout.stackedDescription')}
          />
        </Box>
      )
    },
    {
      title: t('mergeImages.border.title'),
      component: (
        <Box>
          <TextFieldWithDesc
            value={values.borderSize}
            onOwnChange={(value) => updateField('borderSize', value)}
            description={t('mergeImages.border.borderSizeDescription')}
            inputProps={{
              'data-testid': 'border-size-input',
              type: 'number',
              min: 0,
              max: 500,
              step: 1
            }}
          />
          {!isValidBorderSize(values.borderSize) && (
            <Typography color="error" fontSize={12} mt={-2} mb={3}>
              {t('mergeImages.messages.invalidBorderSize')}
            </Typography>
          )}
          <ColorSelector
            value={values.borderColor}
            onColorChange={(value) => updateField('borderColor', value)}
            description={t('mergeImages.border.borderColorDescription')}
            inputProps={{ 'data-testid': 'border-color-input' }}
          />
          {!isValidBorderColor(values.borderColor) && (
            <Typography color="error" fontSize={12} mt={-2} mb={3}>
              {t('mergeImages.messages.invalidBorderColor')}
            </Typography>
          )}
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
      inputComponent={
        <Box>
          <ToolMultipleImageInput
            value={input}
            type="image"
            onChange={setInput}
            accept={['image/*']}
            title={t('mergeImages.inputTitle')}
          />
          <Typography data-testid="merge-order-hint" fontSize={12} mt={1}>
            {t('mergeImages.orderHint')}
          </Typography>
        </Box>
      }
      resultComponent={
        <Box>
          <ToolFileResult
            title={t('mergeImages.resultTitle')}
            value={result}
            extension="png"
            loading={isProcessing}
            loadingText={t('mergeImages.loadingText')}
          />
          {message && (
            <Typography data-testid="merge-message" fontSize={12} mt={1}>
              {message}
            </Typography>
          )}
        </Box>
      }
      toolInfo={{
        title: t('mergeImages.toolInfo.title'),
        description: t('mergeImages.toolInfo.description')
      }}
    />
  );
}
