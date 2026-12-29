import { expect, test as base, type Page } from '@playwright/test';
import path from 'path';
import { PDFDocument } from 'pdf-lib';

/**
 * Every engine the app loads at runtime must come from the app's own origin,
 * so self-hosted instances work offline and visitors are not exposed to third
 * parties. Each test aborts any request to another origin and fails if one
 * was made, after running a tool that exercises one of the bundled engines.
 *
 * Not covered: OCR language data and background-removal models, which are
 * downloaded from a CDN unless configured (src/config/externalAssets.ts).
 */

// Still blocked, but not reported: the navbar's decorative GitHub star button,
// which no tool depends on.
const IGNORED_HOSTS = new Set(['ghbtns.com']);

const test = base.extend<{ thirdPartyRequests: string[] }>({
  thirdPartyRequests: [
    async ({ context, baseURL }, use) => {
      const origin = new URL(baseURL!).origin;
      const requests: string[] = [];
      await context.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.origin === origin) return route.continue();
        if (!IGNORED_HOSTS.has(url.hostname)) requests.push(url.href);
        return route.abort('blockedbyclient');
      });
      await use(requests);
      expect(requests, 'requests to third-party origins').toEqual([]);
    },
    { auto: true }
  ]
});

// Request origins do not depend on the browser, and the WASM engines are
// heavy, so one browser is enough.
test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium only');
test.describe.configure({ timeout: 120_000 });

const uploadFile = (
  page: Page,
  name: string,
  mimeType: string,
  buffer: Buffer
) =>
  page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name, mimeType, buffer });

async function samplePdf() {
  const pdf = await PDFDocument.create();
  pdf.addPage([300, 200]).drawText('OmniTools', { x: 40, y: 100 });
  return Buffer.from(await pdf.save());
}

/** One second of 8 kHz, 16-bit mono silence. */
function silentWav() {
  const sampleRate = 8000;
  const dataSize = sampleRate * 2;
  const wav = Buffer.alloc(44 + dataSize);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); // fmt chunk size
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * 2, 28); // byte rate
  wav.writeUInt16LE(2, 32); // block align
  wav.writeUInt16LE(16, 34); // bits per sample
  wav.write('data', 36);
  wav.writeUInt32LE(dataSize, 40);
  return wav;
}

test('home page renders bundled icons', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('svg.iconify').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
});

test('code editor (Monaco) is bundled', async ({ page }) => {
  await page.goto('/json/prettify');
  const [input, result] = [0, 1].map((i) =>
    page.locator('.monaco-editor').nth(i)
  );
  await input.click();
  // Typing before Monaco focuses its input element would drop keystrokes.
  await expect(
    input.getByRole('textbox', { name: 'Editor content' })
  ).toBeFocused();
  // One input event: per-key typing races the controlled editor's re-renders
  // when the machine is busy, which is unrelated to how Monaco is loaded.
  await page.keyboard.insertText('{"tool":"omni"}');
  await expect(result).toContainText(/"tool":\s"omni"/);
});

test('FFmpeg is bundled', async ({ page }) => {
  await page.goto('/audio/change-speed');
  await uploadFile(page, 'silence.wav', 'audio/wav', silentWav());
  // One preview for the input, one for the result.
  await expect(page.locator('audio[src^="blob:"]')).toHaveCount(2, {
    timeout: 90_000
  });
});

test('Ghostscript is bundled', async ({ page }) => {
  await page.goto('/pdf/compress-pdf');
  await uploadFile(page, 'sample.pdf', 'application/pdf', await samplePdf());
  // One preview for the input, one for the result.
  await expect(page.locator('iframe[src^="blob:"]')).toHaveCount(2, {
    timeout: 90_000
  });
});

test('pdf.js worker for react-pdf is bundled', async ({ page }) => {
  await page.goto('/pdf/form-pdf');
  await uploadFile(page, 'sample.pdf', 'application/pdf', await samplePdf());
  await expect(page.locator('.react-pdf__Page canvas').first()).toBeVisible();
});

test('image compression worker is bundled', async ({ page }) => {
  await page.goto('/image-generic/compress');
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles(
      path.join(__dirname, 'pages/tools/image/png/compress-png/test.png')
    );
  await expect(page.getByAltText('Result')).toBeVisible({ timeout: 30_000 });
});
