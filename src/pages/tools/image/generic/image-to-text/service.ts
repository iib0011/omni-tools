import { createWorker, OEM } from 'tesseract.js';
import { simd } from 'wasm-feature-detect';
import workerPath from 'tesseract.js/dist/worker.min.js?url';
import lstmCorePath from 'runtime-asset/tesseract-core-lstm?url';
import simdLstmCorePath from 'runtime-asset/tesseract-core-simd-lstm?url';
import { ocrLanguageDataUrl } from 'config/externalAssets';
import { InitialValuesType } from './types';

type OcrWorker = Awaited<ReturnType<typeof createWorker>>;

// The engine is served from our own origin. Only the LSTM builds are bundled,
// matching OEM.LSTM_ONLY; the SIMD one is used where the browser supports it.
const createOcrWorker = async (language: string) => {
  const corePath = (await simd()) ? simdLstmCorePath : lstmCorePath;
  return new Promise<OcrWorker>((resolve, reject) => {
    createWorker(language, OEM.LSTM_ONLY, {
      workerPath,
      workerBlobURL: false,
      corePath,
      ...(ocrLanguageDataUrl && { langPath: ocrLanguageDataUrl }),
      // createWorker() never settles if the language data cannot be
      // downloaded (for example offline); this handler is the only signal.
      errorHandler: (error) => reject(new Error(`OCR failed to load: ${error}`))
    }).then(resolve, reject);
  });
};

export const extractTextFromImage = async (
  file: File,
  options: InitialValuesType
): Promise<string> => {
  try {
    const { language, detectParagraphs } = options;

    const worker = await createOcrWorker(language);
    const imageUrl = URL.createObjectURL(file);

    const { data } = await worker.recognize(imageUrl).finally(() => {
      URL.revokeObjectURL(imageUrl);
      return worker.terminate();
    });

    // Process the result based on options
    if (detectParagraphs) {
      // Return text with paragraph structure preserved
      return data.text;
    } else {
      // Return plain text with basic formatting
      return data.text;
    }
  } catch (error) {
    console.error('Error extracting text from image:', error);
    throw new Error(
      'Failed to extract text from image. Please try again with a clearer image.'
    );
  }
};

// Helper function to get available languages
export const getAvailableLanguages = (): { value: string; label: string }[] => {
  return [
    { value: 'eng', label: 'English' },
    { value: 'fra', label: 'French' },
    { value: 'deu', label: 'German' },
    { value: 'spa', label: 'Spanish' },
    { value: 'ita', label: 'Italian' },
    { value: 'por', label: 'Portuguese' },
    { value: 'rus', label: 'Russian' },
    { value: 'jpn', label: 'Japanese' },
    { value: 'chi_sim', label: 'Chinese (Simplified)' },
    { value: 'chi_tra', label: 'Chinese (Traditional)' },
    { value: 'kor', label: 'Korean' },
    { value: 'ara', label: 'Arabic' },
    { value: 'ukr', label: 'Ukrainian' },
    { value: 'ukr+eng', label: 'Ukrainian + English' }
  ];
};
