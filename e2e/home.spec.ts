import { expect, expectNoAxeViolations, test } from './fixtures';

test.describe('home page', () => {
  test('has its document title, one level-1 heading and no WCAG violations', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Recharge cars');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1, name: 'Recharge cars' })).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
