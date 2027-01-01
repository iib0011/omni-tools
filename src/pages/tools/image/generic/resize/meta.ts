import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('image-generic', {
  userTypes: ['generalUsers'],
  i18n: {
    name: 'image:resize.title',
    description: 'image:resize.description',
    shortDescription: 'image:resize.shortDescription'
  },

  path: 'resize',
  icon: 'mdi:resize', // Iconify icon as a string

  keywords: [
    'resize',
    'image',
    'scale',
    'jpg',
    'png',
    'svg',
    'gif',
    'dimensions'
  ],
  component: lazy(() => import('./index'))
});
