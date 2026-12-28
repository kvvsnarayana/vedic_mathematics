import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const SHOTS_DIR = path.resolve(process.cwd(), 'docs/screenshots');

function ensureShotsDir() {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
}

function parseArithmeticPrompt(text: string): number {
  const cleaned = text.replaceAll(',', '').trim();
  const multMatch = cleaned.match(/^(\d+)\s*×\s*(\d+)$/);
  if (multMatch) {
    return Number(multMatch[1]) * Number(multMatch[2]);
  }
  const sqMatch = cleaned.match(/^(\d+)²$/);
  if (sqMatch) {
    const n = Number(sqMatch[1]);
    return n * n;
  }
  throw new Error(`Unsupported prompt format in E2E test: "${text}"`);
}

test.describe('Vedic Math Studio core flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      // Clear only once if not explicitly set during reload assertions
      if (!sessionStorage.getItem('__e2e_init__')) {
        localStorage.clear();
        sessionStorage.setItem('__e2e_init__', '1');
      }
    });
  });

  test('calculator recommends technique, steps through solution, and captures screenshots', async ({
    page,
  }) => {
    ensureShotsDir();
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, 'dashboard-light.png'), fullPage: true });

    await page.getByRole('link', { name: 'Calculator', exact: true }).click();
    await expect(page.getByTestId('calculator-result')).toHaveText('9312');
    await page.screenshot({ path: path.join(SHOTS_DIR, 'calculator-nikhilam.png'), fullPage: true });

    // Switch to mixed-sign borrow example 98 × 103
    await page.getByRole('button', { name: '98 × 103' }).click();
    await expect(page.getByTestId('calculator-result')).toHaveText('10094');

    // Step through visualizer
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.getByText('Step 2 of')).toBeVisible();
    await page.getByRole('button', { name: 'Previous Step' }).click();
    await expect(page.getByText('Step 1 of')).toBeVisible();

    // Urdhva crosswise screenshot
    await page.getByRole('button', { name: '123 × 456' }).click();
    await expect(page.getByTestId('calculator-result')).toHaveText('56088');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOTS_DIR, 'calculator-urdhva.png'), fullPage: true });

    // Learn page screenshot
    await page.getByRole('link', { name: 'Learn', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Learning Library' })).toBeVisible();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(SHOTS_DIR, 'learn-library.png') });
  });

  test('practice flow: generate, correct & incorrect answers, prevent duplicate scoring, and refresh restore', async ({
    page,
  }) => {
    ensureShotsDir();
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto('/practice');
    await page.getByTestId('mode-unlimited').click();
    await page.getByTestId('start-practice-btn').click();

    // First question: submit wrong answer first
    const prompt1 = (await page.getByTestId('practice-question').innerText()).trim();
    const expected1 = parseArithmeticPrompt(prompt1);
    await page.getByTestId('practice-answer-input').fill(String(expected1 + 7));
    await page.getByTestId('practice-submit-btn').click();

    await expect(page.getByTestId('practice-feedback')).toContainText('Not quite');
    await expect(page.getByTestId('practice-score')).toContainText('0');
    await expect(page.getByTestId('practice-answer-input')).toBeDisabled();

    // Pressing Next clears the input field
    await page.getByTestId('practice-next-btn').click();
    await expect(page.getByTestId('practice-answer-input')).toHaveValue('');
    await expect(page.getByTestId('practice-answer-input')).toBeEnabled();

    // Second question: submit correct answer with Enter key
    const prompt2 = (await page.getByTestId('practice-question').innerText()).trim();
    const expected2 = parseArithmeticPrompt(prompt2);
    await page.getByTestId('practice-answer-input').fill(String(expected2));
    await page.getByTestId('practice-answer-input').press('Enter');

    await expect(page.getByTestId('practice-feedback')).toContainText('Correct! +10 pts');
    await expect(page.getByTestId('practice-score')).toContainText('10');

    // Attempted re-submit cannot duplicate score (submit button replaced by Next, input disabled)
    await expect(page.getByTestId('practice-submit-btn')).toHaveCount(0);
    await expect(page.getByTestId('practice-score')).toContainText('10');

    await page.screenshot({ path: path.join(SHOTS_DIR, 'practice-feedback.png'), fullPage: true });

    // Check progress restored after full page reload
    await page.getByRole('link', { name: 'Progress', exact: true }).click();
    await expect(page.getByTestId('progress-attempts-count')).toHaveText('2');
    await page.reload();
    await expect(page.getByTestId('progress-attempts-count')).toHaveText('2');
    await page.screenshot({ path: path.join(SHOTS_DIR, 'progress-dashboard.png'), fullPage: true });
  });

  test('language switching (English ↔ Telugu) and dark theme persist across refresh', async ({
    page,
  }) => {
    ensureShotsDir();
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto('/');
    await page.getByTestId('lang-toggle-desktop').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'te');
    await expect(page.getByRole('link', { name: 'క్యాలిక్యులేటర్', exact: true })).toBeVisible();

    await page.getByTestId('theme-toggle-desktop').click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.screenshot({ path: path.join(SHOTS_DIR, 'dashboard-dark-telugu.png'), fullPage: true });

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'te');
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Switch back to English for clean state check
    await page.getByTestId('lang-toggle-desktop').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('timed speed test runs, scores accurately, and completes summary', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/speed-test');

    await page.getByTestId('speed-start-btn').click();
    await expect(page.getByTestId('speed-time-left')).toBeVisible();

    const prompt = (await page.getByTestId('speed-question').innerText()).trim();
    const expected = parseArithmeticPrompt(prompt);
    await page.getByTestId('speed-answer-input').fill(String(expected));
    await page.getByTestId('speed-answer-input').press('Enter');

    await expect(page.getByTestId('speed-score')).toHaveText('10');

    await page.getByTestId('speed-stop-btn').click();
    await expect(page.getByTestId('speed-summary')).toBeVisible();
    await expect(page.getByTestId('speed-summary')).toContainText('10');
  });
});
