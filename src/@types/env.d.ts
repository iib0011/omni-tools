declare const __APP_VERSION__: string;
declare const __COMMIT_HASH__: string;

interface ImportMetaEnv {
  /** See src/config/externalAssets.ts */
  readonly VITE_OCR_LANG_PATH?: string;
  /** See src/config/externalAssets.ts */
  readonly VITE_BACKGROUND_REMOVAL_DATA_PATH?: string;
}
