import { expect, expectNoAxeViolations, test } from './fixtures';

test.describe('home page', () => {
  test('has its document title, one level-1 heading and no WCAG violations', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Recharge cars');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1, name: 'Recharge cars' })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test("shows its text on the theme's white background", async ({ page }) => {
    await page.goto('/');

    // The first colour behind the heading is the one its text has to contrast with.
    const background = await page.getByRole('heading', { level: 1 }).evaluate((heading) => {
      for (let element: Element | null = heading; element; element = element.parentElement) {
        const colour = getComputedStyle(element).backgroundColor;
        if (colour !== 'rgba(0, 0, 0, 0)') return colour;
      }
      return 'transparent';
    });

    expect(background).toBe('rgb(255, 255, 255)');
  });
});
