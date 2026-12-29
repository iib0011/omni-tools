/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';
import packageJson from './package.json';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const commitHash = execSync('git rev-parse --short HEAD').toString().trim();

/**
 * Files that dependencies load at runtime (workers, WASM). Each one is resolved
 * through the package that loads it, so we bundle the exact copy it expects
 * even when npm nests a different version elsewhere. Import them with `?url`
 * as `runtime-asset/<name>` and pass the URL to the library.
 */
const runtimeAssets: Record<string, string[]> = {
  // react-pdf pins its own pdfjs-dist, and the worker must match it exactly.
  'react-pdf-worker': ['react-pdf', 'pdfjs-dist/build/pdf.worker.min.js'],
  'pdfium-wasm': [
    '@embedpdf/react-pdf-viewer',
    '@embedpdf/snippet',
    '@embedpdf/pdfium/pdfium.wasm'
  ],
  'tesseract-core-lstm': [
    'tesseract.js',
    'tesseract.js-core/tesseract-core-lstm.wasm.js'
  ],
  'tesseract-core-simd-lstm': [
    'tesseract.js',
    'tesseract.js-core/tesseract-core-simd-lstm.wasm.js'
  ]
};

const resolveThrough = (packages: string[]) =>
  packages.reduce(
    (from, request) => createRequire(from).resolve(request),
    import.meta.url
  );

// https://vitejs.dev/config https://vitest.dev/config
export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  resolve: {
    // Regexes so the aliases also match when imported with a ?url query.
    alias: Object.entries(runtimeAssets).map(([name, packages]) => ({
      find: new RegExp(`^runtime-asset/${name}(?=\\?|$)`),
      replacement: resolveThrough(packages)
    }))
  },
  define: {
    'process.env': {},
    __APP_VERSION__: JSON.stringify(packageJson.version),
    __COMMIT_HASH__: JSON.stringify(commitHash)
  },
  optimizeDeps: {
    exclude: [
      '@ffmpeg/ffmpeg',
      '@ffmpeg/util',
      // URL imports, not modules: the dev pre-bundler must leave them alone.
      // Matches every `runtime-asset/<name>` import, whatever its query.
      'runtime-asset'
    ]
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: '.vitest/setup',
    include: ['**/*.test.{ts,tsx}']
  },
  worker: { format: 'es' }
});
