export const COMPRESS_ACTION = 'compress-pdf';
export const PROTECT_ACTION = 'protect-pdf';

export type CompressionLevel = 'low' | 'medium' | 'high';

export type GhostscriptJob =
  | {
      type: typeof COMPRESS_ACTION;
      file: File;
      compressionLevel: CompressionLevel;
    }
  | { type: typeof PROTECT_ACTION; file: File; password: string };

export type GhostscriptResponse =
  | { pdf: Uint8Array<ArrayBuffer> }
  | { error: string };

type JobOptions<T extends GhostscriptJob['type']> = Omit<
  Extract<GhostscriptJob, { type: T }>,
  'type'
>;

/**
 * Runs one Ghostscript job in a dedicated worker and resolves with the
 * resulting PDF. Rejects if the worker fails to start, the WASM binary
 * cannot be loaded, or Ghostscript does not produce an output file.
 */
function runGhostscript(job: GhostscriptJob): Promise<Blob> {
  const worker = new Worker(
    new URL('./background-worker.js', import.meta.url),
    { type: 'module' }
  );

  return new Promise<Blob>((resolve, reject) => {
    worker.addEventListener(
      'message',
      ({ data }: MessageEvent<GhostscriptResponse>) => {
        if ('pdf' in data) {
          resolve(new Blob([data.pdf], { type: 'application/pdf' }));
        } else {
          reject(new Error(data.error));
        }
      }
    );
    worker.addEventListener('error', (event) => {
      event.preventDefault();
      reject(new Error(event.message || 'The Ghostscript worker crashed'));
    });
    worker.postMessage({ target: 'wasm', data: job });
  }).finally(() => worker.terminate());
}

export const compressWithGhostScript = (
  options: JobOptions<typeof COMPRESS_ACTION>
) => runGhostscript({ type: COMPRESS_ACTION, ...options });

export const protectWithGhostScript = (
  options: JobOptions<typeof PROTECT_ACTION>
) => runGhostscript({ type: PROTECT_ACTION, ...options });
