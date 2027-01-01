import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('image-generic', {
  userTypes: ['generalUsers'],
  i18n: {
    name: 'image:compress.title',
    description: 'image:compress.description',
    shortDescription: 'image:compress.shortDescription'
  },

  path: 'compress',
  icon: 'material-symbols-light:compress-rounded',

  keywords: ['image', 'compress', 'downsample', 'reduce', 'quality', 'resize'],
  component: lazy(() => import('./index'))
});
