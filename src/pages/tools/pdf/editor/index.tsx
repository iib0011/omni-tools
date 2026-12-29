import { useState, useEffect, useRef } from 'react';
import { Box, Button } from '@mui/material';
import { PDFViewer } from '@embedpdf/react-pdf-viewer';
import { useTranslation } from 'react-i18next';
import pdfiumWasm from 'runtime-asset/pdfium-wasm?url';

// The PDF engine is served from our own origin instead of jsDelivr. An absolute
// URL, since the viewer loads it from inside a worker.
const wasmUrl = new URL(pdfiumWasm, window.location.href).href;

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
  const { t } = useTranslation('pdf');
  const [src, setSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
            config={{
              src,
              wasmUrl,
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
