import { Box, Slider, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import ToolMultipleImageInput, {
  MultiImageInput
} from '@components/input/ToolMultipleImageInput';
import CheckboxWithDesc from 'components/options/CheckboxWithDesc';
import ToolFileResult from '@components/result/ToolFileResult';
import ToolMultiFileResult from '@components/result/ToolMultiFileResult';
import React, { useState, useContext, useCallback } from 'react';
import * as Yup from 'yup';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import InitialValuesType from './types';
import { convertRawToJPG } from './service';
import { CustomSnackBarContext } from 'contexts/CustomSnackBarContext';
import debounce from 'lodash/debounce';

/**
 * Browsers report no MIME type for most RAW files, so the input is filtered by
 * extension (useFileDrop's isAcceptedFile supports this).
 */
const RAW_EXTENSIONS = [
  '.nef',
  '.nrw',
  '.cr2',
  '.cr3',
  '.crw',
  '.arw',
  '.srf',
  '.sr2',
  '.dng',
  '.orf',
  '.rw2',
  '.raf',
  '.pef',
  '.3fr',
  '.erf',
  '.mrw',
  '.x3f',
  '.raw'
];

const initialValues: InitialValuesType = {
  applyOrientation: true,
  quality: 92
};

const validationSchema = Yup.object({
  applyOrientation: Yup.boolean().required(),
  quality: Yup.number().min(1).max(100).required('Quality is required')
});

export default function ConvertRawToJpg({ title }: ToolComponentProps) {
  const { t } = useTranslation('converters');
  const [input, setInput] = useState<MultiImageInput[]>([]);
  const [results, setResults] = useState<File[]>([]);
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const { showSnackBar } = useContext(CustomSnackBarContext);

  /**
   * The input component builds an object URL preview, but no browser can
   * render a RAW file, so it would show a broken image. Release it and let the
   * component fall back to its icon + filename instead.
   */
  const handleInputChange = (files: MultiImageInput[]) => {
    setInput(
      files.map((item) => {
        if (item.preview) URL.revokeObjectURL(item.preview);
        return { ...item, preview: undefined };
      })
    );
  };

  const compute = async (
    optionsValues: InitialValuesType,
    input: MultiImageInput[]
  ) => {
    if (!input.length) return;

    try {
      setIsProcessing(true);

      const output = await convertRawToJPG(
        input.map((img) => img.file),
        optionsValues
      );

      if (!output) {
        showSnackBar(t('convertRawToJPG.failedToConvert'), 'error');
        setResults([]);
        setZipFile(null);
        return;
      }

      if (output.failed.length) {
        showSnackBar(
          t('convertRawToJPG.someFailed', { count: output.failed.length }),
          'error'
        );
      }

      setResults(output.results);
      setZipFile(output.zipFile);
    } catch (err) {
      console.error('Error in RAW conversion:', err);
      showSnackBar(t('convertRawToJPG.failedToConvert'), 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const debouncedCompute = useCallback(debounce(compute, 1000), []);

  return (
    <ToolContent
      title={title}
      input={input}
      inputComponent={
        <ToolMultipleImageInput
          value={input}
          type={'image'}
          onChange={handleInputChange}
          accept={RAW_EXTENSIONS}
          title={t('convertRawToJPG.inputTitle')}
        />
      }
      resultComponent={
        zipFile ? (
          <ToolMultiFileResult
            title={t('convertRawToJPG.resultTitle')}
            value={results}
            zipFile={zipFile}
            loading={isProcessing}
          />
        ) : (
          <ToolFileResult
            title={t('convertRawToJPG.resultTitle')}
            value={results[0] ?? null}
            extension={'jpg'}
            loading={isProcessing}
          />
        )
      }
      initialValues={initialValues}
      validationSchema={validationSchema}
      getGroups={({ values, updateField }) => [
        {
          title: t('convertRawToJPG.options.title'),
          component: (
            <Box>
              <CheckboxWithDesc
                title={t('convertRawToJPG.options.applyOrientation')}
                description={t(
                  'convertRawToJPG.options.applyOrientationDescription'
                )}
                checked={values.applyOrientation}
                onChange={(val) => updateField('applyOrientation', val)}
              />

              <Box mb={1}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {t('convertRawToJPG.options.quality')} {values.quality}%
                </Typography>
                <Slider
                  value={values.quality}
                  onChange={(_, value) =>
                    updateField(
                      'quality',
                      Array.isArray(value) ? value[0] : value
                    )
                  }
                  min={1}
                  max={100}
                  step={1}
                  disabled={!values.applyOrientation}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(value) => `${value}%`}
                  sx={{ mt: 1 }}
                />
                <Typography variant="caption" color="text.secondary">
                  {t('convertRawToJPG.options.qualityDescription')}
                </Typography>
              </Box>
            </Box>
          )
        }
      ]}
      compute={debouncedCompute}
      setInput={setInput}
    />
  );
}
