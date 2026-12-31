import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('time', {
  path: 'data-transfer-time',
  icon: 'material-symbols:network-check',
  keywords: ['data', 'transfer', 'download', 'upload', 'speed', 'bandwidth'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'time:dataTransferTime.title',
    description: 'time:dataTransferTime.description',
    shortDescription: 'time:dataTransferTime.shortDescription',
    userTypes: ['generalUsers', 'developers']
  }
});
