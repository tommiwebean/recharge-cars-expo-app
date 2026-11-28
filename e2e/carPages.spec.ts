import { expect, expectNoAxeViolations, test } from './fixtures';

const XC90_LEARN = 'Learn about XC90 Recharge plug-in hybrid';

test.describe('car pages', () => {
  test('the learn page names its car in the document title and the heading', async ({ page }) => {
    await page.goto('/learn/xc90-recharge');

    await expect(page.getByRole('heading', { level: 1, name: XC90_LEARN })).toBeVisible();
    await expect(page).toHaveTitle(XC90_LEARN);
    await expect(page.getByRole('link', { name: 'Back to all cars' })).toHaveAttribute('href', '/');
    await expectNoAxeViolations(page);
  });

  test('the shop pages tell the two XC40 Recharge cars apart', async ({ page }) => {
    await page.goto('/shop/xc40-bev');

    await expect(
      page.getByRole('heading', { level: 1, name: 'Shop XC40 Recharge pure electric' }),
    ).toBeVisible();
    await expect(page).toHaveTitle('Shop XC40 Recharge pure electric');
  });

  test.describe('when the cars fail to load', () => {
    test.use({ expectedConsoleError: /status of 404|\[query \["cars"\]\]/ });

    test('explains the failure, and Try again brings the page with the focus on its heading', async ({
      page,
    }) => {
      let requests = 0;
      await page.route('**/api/cars.json', async (route) => {
        requests += 1;
        await (requests === 1 ? route.fulfill({ status: 404 }) : route.continue());
      });
      await page.goto('/learn/xc90-recharge');

      const alert = page.getByRole('alert');
      await expect(alert).toContainText('This car could not be loaded');
      await expect(alert).toContainText(
        'The car data is not available right now. Try again later.',
      );
      await expect(page).toHaveTitle('This car could not be loaded');
      await expectNoAxeViolations(page);

      await page.getByRole('button', { name: 'Try again' }).focus();
      await page.keyboard.press('Enter');

      await expect(page.getByRole('heading', { level: 1, name: XC90_LEARN })).toBeFocused();
      await expect(page).toHaveTitle(XC90_LEARN);
    });
  });
});
