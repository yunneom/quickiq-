import { expect, test } from '@playwright/test';
import { boardPuzzle } from '../../lib/boards';
import { sudokuPuzzle } from '../../lib/boards/sudoku';

/** The puzzles run without the database, so they must work end to end here. */
const today = () => Math.floor(Date.now() / 86_400_000);

for (const game of ['chess', 'omok', 'othello', 'go'] as const) {
  test(`${game}: a wrong move is refused, the right one solves it`, async ({ page }) => {
    await page.goto(`/ko/puzzles/${game}`);
    const status = page.getByTestId('puzzle-status');
    await expect(status).toHaveAttribute('data-status', 'playing');
    const p = boardPuzzle(game, today());
    const cell = (i: number) => page.locator(`[data-cell="${i}"]`);
    if (p.from !== undefined) await cell(p.from).click();
    await cell(p.cells.findIndex((v, i) => !v && i !== p.answer)).click();
    await expect(status).toHaveAttribute('data-status', 'wrong');
    if (p.from !== undefined) await cell(p.from).click();
    await cell(p.answer).click();
    await expect(status).toHaveAttribute('data-status', 'solved');
    await page.getByRole('button', { name: '다음 문제' }).click();
    await expect(status).toHaveAttribute('data-status', 'playing');
  });
}

test('sudoku can be completed by hand', async ({ page }) => {
  await page.goto('/en/puzzles/sudoku');
  const { givens, solution } = sudokuPuzzle(today(), 6);
  await expect(page.locator('[data-cell="0"]')).toBeVisible();
  for (let i = 0; i < 36; i++) {
    if (givens[i]) continue;
    await page.locator(`[data-cell="${i}"]`).click();
    await page.locator(`[data-digit="${solution[i]}"]`).click();
  }
  await expect(page.getByTestId('puzzle-status')).toHaveAttribute('data-status', 'solved');
});

test('the home page links to the puzzles', async ({ page }) => {
  await page.goto('/ko');
  await page.getByTestId('hub-card-puzzles').click();
  await expect(page.getByTestId('puzzle-card-sudoku')).toBeVisible();
});
