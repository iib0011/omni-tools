import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('string', {
  userTypes: ['developers'],
  i18n: {
    name: 'string:hiddenCharacterDetector.title',
    description: 'string:hiddenCharacterDetector.description',
    shortDescription: 'string:hiddenCharacterDetector.shortDescription',
    longDescription: 'string:hiddenCharacterDetector.longDescription'
  },
  path: 'hidden-character-detector',
  icon: 'material-symbols:visibility-off',
  keywords: ['unicode', 'rtl', 'override', 'security', 'invisible'],
  component: lazy(() => import('./index'))
});
