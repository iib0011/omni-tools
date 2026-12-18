/**
 * Bundles Monaco instead of letting @monaco-editor/react fetch it from a CDN.
 * Import the editor from here so the configuration always runs first.
 *
 * Only the editor core and the languages our tools use are included: JSON
 * (with its validation worker) and XML. Other language ids, such as "tsv" or
 * "jsonl", fall back to plain text, as they did with the CDN build.
 */
import { loader } from '@monaco-editor/react';
import 'monaco-editor/esm/vs/editor/edcore.main';
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';
import 'monaco-editor/esm/vs/language/json/monaco.contribution';
import 'monaco-editor/esm/vs/basic-languages/xml/xml.contribution';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import JsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';

declare global {
  interface Window {
    MonacoEnvironment?: monaco.Environment;
  }
}

self.MonacoEnvironment = {
  getWorker: (_workerId: string, label: string) =>
    label === 'json' ? new JsonWorker() : new EditorWorker()
};

loader.config({ monaco });

export { default as Editor } from '@monaco-editor/react';
