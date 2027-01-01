import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('image-generic', {
  userTypes: ['generalUsers'],
  i18n: {
    name: 'image:watermark.title',
    description: 'image:watermark.description',
    shortDescription: 'image:watermark.shortDescription'
  },

  path: 'watermark',
  icon: 'mdi:watermark',

  keywords: [
    'watermark',
    'image',
    'text',
    'filename',
    'overlay',
    'branding',
    'stamp'
  ],

  component: lazy(() => import('./index'))
});
