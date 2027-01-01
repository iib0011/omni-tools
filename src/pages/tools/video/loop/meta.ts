import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('video', {
  path: 'loop',
  icon: 'ic:outline-loop',

  keywords: ['video', 'loop', 'repeat', 'continuous'],
  component: lazy(() => import('./index')),
  userTypes: ['generalUsers'],
  i18n: {
    name: 'video:loop.title',
    description: 'video:loop.description',
    shortDescription: 'video:loop.shortDescription'
  }
});
