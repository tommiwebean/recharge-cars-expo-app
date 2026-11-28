import { expect, expectNoAxeViolations, test } from './fixtures';

// npx expo serve answers an unknown address with a bare 404, so the tests load the pre-rendered
// not-found page itself, which a host serves for any unknown address.
const NOT_FOUND_PAGE = '/+not-found';

test.describe('the not-found page', () => {
  test('says "Page not found", with its document title and the way back', async ({ page }) => {
    await page.goto(NOT_FOUND_PAGE);

    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page).toHaveTitle('Page not found');
    await expect(page.getByRole('link', { name: 'Back to all cars' })).toHaveAttribute('href', '/');
    await expectNoAxeViolations(page);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('still says what happened', async ({ page }) => {
      await page.goto(NOT_FOUND_PAGE);

      await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    });
  });
});
