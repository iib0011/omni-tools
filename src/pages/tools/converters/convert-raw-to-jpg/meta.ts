import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('converters', {
  i18n: {
    name: 'converters:convertRawToJPG.title',
    description: 'converters:convertRawToJPG.description',
    shortDescription: 'converters:convertRawToJPG.shortDescription'
  },

  path: 'convert-raw-to-jpg',
  icon: 'ph:camera-thin',

  alternativeCategories: ['image-generic'],
  keywords: [
    'raw',
    'nef',
    'cr2',
    'cr3',
    'arw',
    'dng',
    'orf',
    'rw2',
    'raf',
    'nikon',
    'canon',
    'sony',
    'convert',
    'jpg',
    'jpeg',
    'camera',
    'photo'
  ],
  component: lazy(() => import('./index'))
});
