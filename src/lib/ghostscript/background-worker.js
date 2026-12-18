import gsWasmUrl from './gs-worker.wasm?url';
import { COMPRESS_ACTION, PROTECT_ACTION } from './worker-init';

const PDF_SETTINGS = {
  low: '/printer', // Higher quality, less compression
  medium: '/ebook', // Medium quality and compression
  high: '/screen' // Lower quality, higher compression
};

/** Ghostscript arguments specific to each action. */
function actionArguments(job) {
  switch (job.type) {
    case COMPRESS_ACTION:
      return [
        `-dPDFSETTINGS=${
          PDF_SETTINGS[job.compressionLevel] ?? PDF_SETTINGS.medium
        }`
      ];
    case PROTECT_ACTION:
      if (!job.password) {
        throw new Error('Password is required for encryption');
      }
      return [
        `-sOwnerPassword=${job.password}`,
        `-sUserPassword=${job.password}`,
        // Permissions (prevent copying/printing/etc)
        '-dEncryptionPermissions=-4'
      ];
    default:
      throw new Error(`Unknown Ghostscript action: ${job.type}`);
  }
}

/**
 * Runs Ghostscript once on the job's file. Each worker handles a single job
 * and is terminated afterwards, so the Emscripten module is loaded once here.
 */
async function runJob(job) {
  const args = [
    '-sDEVICE=pdfwrite',
    '-dCompatibilityLevel=1.4',
    ...actionArguments(job),
    '-DNOPAUSE',
    '-dQUIET',
    '-dBATCH',
    '-sOutputFile=output.pdf',
    'input.pdf'
  ];
  const input = new Uint8Array(await job.file.arrayBuffer());

  return new Promise((resolve, reject) => {
    const fail = (reason) =>
      reject(new Error(`Ghostscript failed to run: ${reason}`));
    // The Emscripten glue leaves some failures unhandled, such as the WASM
    // binary failing to download, so they would otherwise never settle.
    self.addEventListener('unhandledrejection', ({ reason }) =>
      fail(reason instanceof Error ? reason.message : reason)
    );
    self.Module = {
      arguments: args,
      locateFile: (path) => (path === 'gs-worker.wasm' ? gsWasmUrl : path),
      preRun: [() => self.Module.FS.writeFile('input.pdf', input)],
      postRun: [
        () => {
          try {
            resolve(self.Module.FS.readFile('output.pdf'));
          } catch {
            reject(new Error('Ghostscript did not produce an output file'));
          }
        }
      ],
      onAbort: fail,
      print: () => {},
      printErr: () => {},
      noExitRuntime: 1
    };
    import('./gs-worker.js').catch(reject);
  });
}

self.addEventListener('message', async ({ data: message }) => {
  if (message.target !== 'wasm') return;

  try {
    const pdf = await runJob(message.data);
    self.postMessage({ pdf }, [pdf.buffer]);
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : String(error)
    });
  }
});
