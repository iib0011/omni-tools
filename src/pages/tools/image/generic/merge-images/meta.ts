import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('image-generic', {
  i18n: {
    name: 'image:mergeImages.title',
    description: 'image:mergeImages.description',
    shortDescription: 'image:mergeImages.shortDescription',
    userTypes: ['generalUsers']
  },

  path: 'merge-images',
  icon: 'mdi:image-multiple',

  keywords: [
    'merge',
    'images',
    'combine',
    'pictures',
    'join',
    'side by side',
    'stacked',
    'collage',
    'stitch'
  ],

  component: lazy(() => import('./index'))
});
