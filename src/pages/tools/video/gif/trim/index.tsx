import { Box, Typography } from '@mui/material';
import React, { useCallback, useMemo, useState } from 'react';
import * as Yup from 'yup';
import ToolFileResult from '@components/result/ToolFileResult';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import { GetGroupsType } from '@components/options/ToolOptions';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import ToolImageInput from '@components/input/ToolImageInput';
import { updateNumberField } from '@utils/string';
import { debounce } from 'lodash';
import { useTranslation } from 'react-i18next';
import { GifInfo, getGifInfo, trimGif } from './service';
import { InitialValuesType } from './types';

const initialValues: InitialValuesType = {
  start: 0,
  end: 0
};

export default function TrimGif({ title }: ToolComponentProps) {
  const { t } = useTranslation('video');
  const [input, setInput] = useState<File | null>(null);
  const [gifInfo, setGifInfo] = useState<GifInfo | null>(null);
  const [result, setResult] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const validationSchema = Yup.object({
    start: Yup.number().min(0, t('gif.trim.startPositive')),
    end: Yup.number().moreThan(Yup.ref('start'), t('gif.trim.endAfterStart'))
  });

  // only state setters are used, which never change: one debounced function serves all renders
  const compute = useCallback(
    async (optionsValues: InitialValuesType, input: File | null) => {
      if (!input) return;
      const { start, end } = optionsValues;
      if (start < 0 || end <= start) return;
      setLoading(true);

      try {
        setResult(await trimGif(input, optionsValues));
      } catch (error) {
        console.error('Error trimming GIF:', error);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const debouncedCompute = useMemo(() => debounce(compute, 1000), [compute]);

  const handleInputChange = async (
    file: File | null,
    setFieldValue: (fieldName: string, value: any) => void
  ) => {
    setInput(file);
    setResult(null);
    if (!file) {
      setGifInfo(null);
      return;
    }
    try {
      const info = getGifInfo(new Uint8Array(await file.arrayBuffer()));
      setGifInfo(info);
      setFieldValue('start', 0);
      setFieldValue('end', info.duration);
    } catch (error) {
      console.error('Error reading GIF:', error);
      setGifInfo(null);
    }
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('gif.trim.timestamps'),
      component: (
        <Box>
          {gifInfo && (
            <Typography variant="body2" color="text.secondary" mb={2}>
              {t('gif.trim.gifInfo', {
                duration: gifInfo.duration,
                frames: gifInfo.frames
              })}
            </Typography>
          )}
          <TextFieldWithDesc
            onOwnChange={(value) =>
              updateNumberField(value, 'start', updateField)
            }
            value={values.start}
            name="start"
            label={t('gif.trim.startTime')}
            description={t('gif.trim.startTimeDescription')}
          />
          <TextFieldWithDesc
            onOwnChange={(value) =>
              updateNumberField(value, 'end', updateField)
            }
            value={values.end}
            name="end"
            label={t('gif.trim.endTime')}
            description={t('gif.trim.endTimeDescription')}
          />
        </Box>
      )
    }
  ];

  return (
    <ToolContent
      title={title}
      input={input}
      renderCustomInput={(_, setFieldValue) => (
        <ToolImageInput
          value={input}
          onChange={(file) => handleInputChange(file, setFieldValue)}
          accept={['image/gif']}
          title={t('gif.trim.inputTitle')}
        />
      )}
      resultComponent={
        <ToolFileResult
          title={t('gif.trim.resultTitle')}
          value={result}
          loading={loading}
          extension={'gif'}
        />
      }
      initialValues={initialValues}
      getGroups={getGroups}
      compute={debouncedCompute}
      setInput={setInput}
      validationSchema={validationSchema}
    />
  );
}
