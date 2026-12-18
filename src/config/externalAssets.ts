/**
 * Model data that is too large to bundle with the app (tens to hundreds of
 * MB). Unless configured, the libraries download it from their CDNs the first
 * time a tool needs it. For offline or private deployments, host the files
 * yourself and set these variables at build time (see .env.example).
 *
 * Every other runtime asset (FFmpeg, Ghostscript, pdf.js, Monaco, the
 * Tesseract engine, icons) is bundled and served from the app's own origin.
 */

/** Resolves a configured folder to an absolute URL without a trailing slash. */
function assetFolder(path: string | undefined): string | undefined {
  if (!path?.trim()) return undefined;
  const base = new URL(import.meta.env.BASE_URL, window.location.origin);
  return new URL(path.trim(), base).href.replace(/\/+$/, '');
}

/** Folder holding `<lang>.traineddata.gz` files for the OCR tool. */
export const ocrLanguageDataUrl = assetFolder(
  import.meta.env.VITE_OCR_LANG_PATH
);

/** Folder holding the `@imgly/background-removal-data` files. */
export const backgroundRemovalDataUrl = assetFolder(
  import.meta.env.VITE_BACKGROUND_REMOVAL_DATA_PATH
);
