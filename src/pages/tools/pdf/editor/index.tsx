import { useState, useEffect, useRef } from 'react';
import { Box, Button } from '@mui/material';
import {
  PDFViewer,
  type PDFViewerRef,
  type I18nPlugin
} from '@embedpdf/react-pdf-viewer';
import merge from 'lodash/merge';
import { useTranslation } from 'react-i18next';

// EmbedPDF keeps its built-in locales read-only. Register a private variant
// so the editor can reuse its translations with our Taiwan terminology.
const TAIWAN_VIEWER_LOCALE = 'zh-TW-x-omni';

const DEFAULT_FONT_COLOR = '#000000';

const annotationsConfig = {
  tools: [
    { id: 'freeText', defaults: { fontColor: DEFAULT_FONT_COLOR } },
    { id: 'freeTextCallout', defaults: { fontColor: DEFAULT_FONT_COLOR } },
    {
      id: 'ink',
      defaults: {
        strokeColor: DEFAULT_FONT_COLOR,
        color: DEFAULT_FONT_COLOR,
        strokeWidth: 2,
        opacity: 1
      }
    }
  ]
};

export default function PdfEditor() {
  const { t, i18n } = useTranslation('pdf');
  const viewer = useRef<PDFViewerRef>(null);
  const language = i18n.resolvedLanguage || 'en';
  const locale =
    language === 'zh' ? 'zh-CN' : language === 'pt' ? 'pt-BR' : language;
  const [src, setSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Update the embedded viewer in place to preserve unsaved annotations.
  useEffect(() => {
    let active = true;
    viewer.current?.registry?.then((registry) => {
      if (!active) return;
      const translations = registry.getPlugin<I18nPlugin>('i18n')?.provides();
      if (!translations) return;
      if (locale === 'zh-TW') {
        const base = translations.getLocaleInfo(locale);
        if (base && !translations.hasLocale(TAIWAN_VIEWER_LOCALE)) {
          translations.registerLocale({
            ...base,
            code: TAIWAN_VIEWER_LOCALE,
            translations: merge(
              {},
              base.translations,
              t('editor.viewer', { returnObjects: true })
            )
          });
        }
        if (base) {
          translations.setLocale(TAIWAN_VIEWER_LOCALE);
          return;
        }
      }
      translations.setLocale(translations.hasLocale(locale) ? locale : 'en');
    });
    return () => {
      active = false;
    };
  }, [src, locale, t]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSrc(URL.createObjectURL(file));
  };

  const handleClear = () => {
    setSrc(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  useEffect(
    () => () => {
      if (src) URL.revokeObjectURL(src);
    },
    [src]
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Box sx={{ p: 1 }}>
        <Button variant="contained" component="label">
          {t('editor.upload')}
          <input
            type="file"
            accept="application/pdf"
            hidden
            onChange={handleUpload}
          />
        </Button>
        <Button
          variant="outlined"
          style={{ marginLeft: '10px' }}
          disabled={!src}
          onClick={handleClear}
        >
          {t('editor.clear')}
        </Button>
      </Box>
      {src && (
        <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <PDFViewer
            key={src}
            ref={viewer}
            config={{
              src,
              i18n: { defaultLocale: locale, fallbackLocale: 'en' },
              theme: { preference: 'system' },
              annotations: annotationsConfig
            }}
            style={{ height: '100%' }}
          />
        </Box>
      )}
    </Box>
  );
}
