import type { Page } from '@playwright/test';

import { theme } from '../src/theme';
import { expect, test } from './fixtures';

/** A colour of the theme as a browser computes it, such as "rgb(28, 107, 186)". */
function rgb(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );
  return `rgb(${red}, ${green}, ${blue})`;
}

/** How the element with the focus draws its outline, and whether the browser shows its ring. */
function focusOutline() {
  const element = document.activeElement;
  if (!(element instanceof HTMLElement)) return null;
  const { outlineStyle, outlineWidth, outlineOffset, outlineColor } = getComputedStyle(element);
  return {
    shown: element.matches(':focus-visible'),
    style: outlineStyle,
    width: outlineWidth,
    offset: outlineOffset,
    color: outlineColor,
  };
}

/**
 * How many pixels of the focus ring, or of the card that holds the focus, lie outside the areas
 * that show them: the window, and every element that clips its content, such as the car row. Zero
 * when everything is in view.
 */
function focusOutOfView() {
  const element = document.activeElement;
  if (!(element instanceof HTMLElement)) return Number.POSITIVE_INFINITY;
  const style = getComputedStyle(element);
  const reach = Number.parseFloat(style.outlineWidth) + Number.parseFloat(style.outlineOffset);
  const box = element.getBoundingClientRect();
  const ring = {
    left: box.left - reach,
    top: box.top - reach,
    right: box.right + reach,
    bottom: box.bottom + reach,
  };
  const card = element.closest('li')?.getBoundingClientRect();
  const views: Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>[] = [
    { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight },
  ];
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(parent);
    if (overflowX !== 'visible' || overflowY !== 'visible') {
      views.push(parent.getBoundingClientRect());
    }
  }
  const shown = card ? [ring, card] : [ring];
  return Math.max(
    0,
    ...shown.flatMap((area) =>
      views.flatMap((view) => [
        view.left - area.left,
        view.top - area.top,
        area.right - view.right,
        area.bottom - view.bottom,
      ]),
    ),
  );
}

/**
 * Fails unless the element with the focus shows the theme's focus ring (WCAG 2.4.7), with the ring
 * and the card that holds the focus all in view (WCAG 2.4.11).
 */
async function expectFocusInView(page: Page) {
  expect(await page.evaluate(focusOutline)).toEqual({
    shown: true,
    style: 'solid',
    width: `${theme.sizes.focusRing.width}px`,
    offset: `${theme.sizes.focusRing.offset}px`,
    color: rgb(theme.colors.indicator.focusRing),
  });
  await expect.poll(() => page.evaluate(focusOutOfView)).toBeLessThan(0.5);
}

test.describe('the focus ring on other screens', () => {
  test('shows on a car page’s link', async ({ page }) => {
    await page.goto('/learn/xc90-recharge');
    await expect(page.getByRole('link', { name: 'Back to all cars' })).toBeVisible();

    await page.keyboard.press('Tab');

    await expect(page.getByRole('link', { name: 'Back to all cars' })).toBeFocused();
    await expectFocusInView(page);
  });

  test.describe('when the cars fail to load', () => {
    test.use({ expectedConsoleError: /status of 500|\[query \["cars"\]\]/ });

    test('shows on Try again', async ({ page }) => {
      await page.route('**/api/cars.json', (route) => route.fulfill({ status: 500 }));
      await page.goto('/');
      const retry = page.getByRole('button', { name: 'Try again' });
      await expect(retry).toBeVisible();

      await page.keyboard.press('Tab');

      await expect(retry).toBeFocused();
      await expectFocusInView(page);
    });
  });
});
