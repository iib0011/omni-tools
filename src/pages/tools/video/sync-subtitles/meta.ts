import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('video', {
  path: 'sync-subtitles',
  icon: 'material-symbols:subtitles',
  keywords: [
    'subtitle',
    'subtitles',
    'srt',
    'vtt',
    'ass',
    'ssa',
    'sync',
    'shift',
    'delay',
    'offset',
    'timing',
    'captions',
    'video'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'video:syncSubtitles.title',
    description: 'video:syncSubtitles.description',
    shortDescription: 'video:syncSubtitles.shortDescription',
    userTypes: ['generalUsers']
  }
});
