import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('gif', {
  path: 'trim',
  icon: 'material-symbols:content-cut',

  keywords: ['gif', 'trim', 'cut', 'animation', 'shorten', 'frames'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'video:gif.trim.title',
    description: 'video:gif.trim.description',
    shortDescription: 'video:gif.trim.shortDescription',
    userTypes: ['generalUsers']
  }
});
