import { expect, test } from './fixtures';

test.describe('navigation between the list and a car page', () => {
  test('the document title follows the page there and back', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Recharge cars');

    await page.goto('/learn/xc90-recharge');
    await expect(page).toHaveTitle('Learn about XC90 Recharge plug-in hybrid');

    await page.getByRole('link', { name: 'Back to all cars' }).click();

    await expect(page.getByRole('heading', { level: 1, name: 'Recharge cars' })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    await expect(page).toHaveTitle('Recharge cars');
  });
});
