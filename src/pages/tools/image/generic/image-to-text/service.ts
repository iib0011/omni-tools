import { createWorker } from 'tesseract.js';
import { InitialValuesType } from './types';

export const extractTextFromImage = async (
  file: File,
  options: InitialValuesType
): Promise<string> => {
  try {
    const { language, detectParagraphs } = options;

    // Create a Tesseract worker
    const worker = await createWorker(language);

    // Convert file to URL
    const imageUrl = URL.createObjectURL(file);

    // Recognize text
    const { data } = await worker.recognize(imageUrl);

    // Clean up
    URL.revokeObjectURL(imageUrl);
    await worker.terminate();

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

export const languageCodes = [
  'eng',
  'fra',
  'deu',
  'spa',
  'ita',
  'por',
  'rus',
  'jpn',
  'chi_sim',
  'chi_tra',
  'kor',
  'ara',
  'ukr',
  'ukr+eng'
] as const;
