import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('string', {
  userTypes: ['generalUsers', 'developers'],
  i18n: {
    name: 'string:textReplacer.title',
    description: 'string:textReplacer.description',
    shortDescription: 'string:textReplacer.shortDescription'
  },

  path: 'replacer',

  icon: 'material-symbols-light:find-replace',

  keywords: ['text', 'replace'],
  component: lazy(() => import('./index'))
});
