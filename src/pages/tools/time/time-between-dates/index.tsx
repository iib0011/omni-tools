import type { TFunction } from 'i18next';
import { Box, Paper, Typography } from '@mui/material';
import React, { useState } from 'react';
import ToolContent from '@components/ToolContent';
import TextFieldWithDesc from '@components/options/TextFieldWithDesc';
import SelectWithDesc from '@components/options/SelectWithDesc';
import {
  calculateTimeBetweenDates,
  formatTimeWithLargestUnit,
  getTimeWithTimezone,
  unitHierarchy
} from './service';
import * as Yup from 'yup';
import { CardExampleType } from '@components/examples/ToolExamples';
import { useTranslation } from 'react-i18next';

type TimeUnit =
  | 'milliseconds'
  | 'seconds'
  | 'minutes'
  | 'hours'
  | 'days'
  | 'months'
  | 'years';

type InitialValuesType = {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  startTimezone: string;
  endTimezone: string;
};

const initialValues: InitialValuesType = {
  startDate: new Date().toISOString().split('T')[0],
  startTime: '00:00',
  endDate: new Date().toISOString().split('T')[0],
  endTime: '12:00',
  startTimezone: 'local',
  endTimezone: 'local'
};

const zoneOffsets = [
  ...Array.from(
    new Map(
      Intl.supportedValuesOf('timeZone').map((tz) => {
        const formatter = new Intl.DateTimeFormat('en', {
          timeZone: tz,
          timeZoneName: 'shortOffset'
        });

        const offset =
          formatter
            .formatToParts(new Date())
            .find((part) => part.type === 'timeZoneName')?.value || '';

        const value = offset.replace('UTC', 'GMT');

        return [
          value, // key for Map to ensure uniqueness
          {
            value,
            label: `${value} (${tz})`
          }
        ];
      })
    ).values()
  ).sort((a, b) => a.value.localeCompare(b.value, undefined, { numeric: true }))
];

const getExampleCards = (
  t: TFunction<'time'>
): CardExampleType<InitialValuesType>[] => [
  {
    title: t('timeBetweenDates.examples.1.title'),
    description: t('timeBetweenDates.examples.1.description'),
    sampleOptions: {
      startDate: '2023-01-01',
      startTime: '12:00',
      endDate: '2024-01-01',
      endTime: '12:00',
      startTimezone: 'local',
      endTimezone: 'local'
    },
    sampleResult: t('timeBetweenDates.examples.1.sampleResult')
  },
  {
    title: t('timeBetweenDates.examples.2.title'),
    description: t('timeBetweenDates.examples.2.description'),
    sampleOptions: {
      startDate: '2023-01-01',
      startTime: '12:00',
      endDate: '2023-01-01',
      endTime: '12:00',
      startTimezone: 'GMT-5',
      endTimezone: 'GMT'
    },
    sampleResult: t('timeBetweenDates.examples.2.sampleResult')
  },
  {
    title: t('timeBetweenDates.examples.3.title'),
    description: t('timeBetweenDates.examples.3.description'),
    sampleOptions: {
      startDate: '2023-01-01',
      startTime: '09:30',
      endDate: '2023-01-03',
      endTime: '14:45',
      startTimezone: 'local',
      endTimezone: 'local'
    },
    sampleResult: t('timeBetweenDates.examples.3.sampleResult')
  }
];

export default function TimeBetweenDates() {
  const { t } = useTranslation('time');
  const validationSchema = Yup.object({
    startDate: Yup.string().required(
      t('timeBetweenDates.controls.startDateRequired')
    ),
    startTime: Yup.string().required(
      t('timeBetweenDates.controls.startTimeRequired')
    ),
    endDate: Yup.string().required(
      t('timeBetweenDates.controls.endDateRequired')
    ),
    endTime: Yup.string().required(
      t('timeBetweenDates.controls.endTimeRequired')
    ),
    startTimezone: Yup.string(),
    endTimezone: Yup.string()
  });

  const timezoneOptions = [
    { value: 'local', label: t('timeBetweenDates.controls.localTime') },
    ...zoneOffsets
  ];
  const [result, setResult] = useState<string>('');

  return (
    <ToolContent
      title={t('timeBetweenDates.title')}
      inputComponent={null}
      resultComponent={
        result ? (
          <Paper
            elevation={3}
            sx={{
              p: 3,
              borderLeft: '5px solid',
              borderColor: 'primary.main',
              bgcolor: 'background.paper',
              maxWidth: '100%',
              mx: 'auto'
            }}
          >
            <Typography
              variant="h4"
              align="center"
              sx={{ fontWeight: 'bold', color: 'primary.main' }}
            >
              {result}
            </Typography>
          </Paper>
        ) : null
      }
      initialValues={initialValues}
      validationSchema={validationSchema}
      exampleCards={getExampleCards(t)}
      toolInfo={{
        title: t('timeBetweenDates.toolInfo.title'),
        description: t('timeBetweenDates.toolInfo.description')
      }}
      getGroups={({ values, updateField }) => [
        {
          title: t('timeBetweenDates.startDateTime'),
          component: (
            <Box>
              <TextFieldWithDesc
                description={t('timeBetweenDates.startDate')}
                value={values.startDate}
                onOwnChange={(val) => updateField('startDate', val)}
                type="date"
              />
              <TextFieldWithDesc
                description={t('timeBetweenDates.startTime')}
                value={values.startTime}
                onOwnChange={(val) => updateField('startTime', val)}
                type="time"
              />
              <SelectWithDesc
                description={t('timeBetweenDates.startTimezone')}
                selected={values.startTimezone}
                onChange={(val: string) => updateField('startTimezone', val)}
                options={timezoneOptions}
              />
            </Box>
          )
        },
        {
          title: t('timeBetweenDates.endDateTime'),
          component: (
            <Box>
              <TextFieldWithDesc
                description={t('timeBetweenDates.endDate')}
                value={values.endDate}
                onOwnChange={(val) => updateField('endDate', val)}
                type="date"
              />
              <TextFieldWithDesc
                description={t('timeBetweenDates.endTime')}
                value={values.endTime}
                onOwnChange={(val) => updateField('endTime', val)}
                type="time"
              />
              <SelectWithDesc
                description={t('timeBetweenDates.endTimezone')}
                selected={values.endTimezone}
                onChange={(val: string) => updateField('endTimezone', val)}
                options={timezoneOptions}
              />
            </Box>
          )
        }
      ]}
      compute={(values) => {
        try {
          const startDateTime = getTimeWithTimezone(
            values.startDate,
            values.startTime,
            values.startTimezone
          );

          const endDateTime = getTimeWithTimezone(
            values.endDate,
            values.endTime,
            values.endTimezone
          );

          // Calculate time difference
          const difference = calculateTimeBetweenDates(
            startDateTime,
            endDateTime
          );

          // Auto-determine the best unit to display based on the time difference
          const bestUnit: TimeUnit =
            unitHierarchy.find((unit) => difference[unit] > 0) ||
            'milliseconds';

          const formattedDifference = formatTimeWithLargestUnit(
            difference,
            bestUnit,
            t
          );

          setResult(formattedDifference);
        } catch {
          setResult(t('timeBetweenDates.controls.error'));
        }
      }}
    />
  );
}
