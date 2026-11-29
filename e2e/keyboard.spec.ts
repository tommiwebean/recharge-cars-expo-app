import type { Page } from '@playwright/test';

import shippedCars from '../public/api/cars.json';
import { theme } from '../src/theme';
import { expect, test } from './fixtures';

const CAR_NAMES = shippedCars.map(({ modelName, modelType }) => `${modelName} ${modelType}`);

/** The chips of the filter above the carousel, the first stops of Tab on the page. */
const FILTER_CHIPS = ['All', 'SUV', 'Estate', 'Sedan'];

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

/**
 * The names of the carousel's controls in the order of Tab, after the cards' links, which have
 * brought the row to its end. There Next cars is disabled, so Tab passes it by.
 */
function controlNames(desktop: boolean) {
  return desktop ? ['Previous cars'] : CAR_NAMES.map((car, index) => `${car}, ${index + 1} of 8`);
}

test.describe('the keyboard in the carousel', () => {
  test('moves through the filter, the cards’ links and then the controls in visual order, each in view with its focus ring', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    await expect(page.getByRole('region', { name: 'Cars' }).getByRole('listitem')).toHaveCount(8);
    const path = [
      ...FILTER_CHIPS,
      ...CAR_NAMES.flatMap((car) => [`Learn about ${car}`, `Shop ${car}`]),
      ...controlNames(testInfo.project.name === 'desktop'),
    ];
    const focused = page.locator(':focus');

    for (const name of path) {
      await page.keyboard.press('Tab');
      await expect(focused).toHaveAccessibleName(name);
      await expectFocusInView(page);
    }

    // No keyboard trap (WCAG 2.1.2): the focus leaves the carousel and comes back the same way.
    const last = page.getByRole('button', { name: path.at(-1) });
    await page.keyboard.press('Tab');
    await expect(last).not.toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(last).toBeFocused();

    for (const name of path.slice(0, -1).reverse()) {
      await page.keyboard.press('Shift+Tab');
      await expect(focused).toHaveAccessibleName(name);
      await expectFocusInView(page);
    }
  });

  test('keeps the focus on a dot at either end of the row', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'desktop', 'A desktop has buttons, which #27 checks.');
    await page.goto('/');
    const first = page.getByRole('button', { name: `${CAR_NAMES[0]}, 1 of 8` });
    const last = page.getByRole('button', { name: `${CAR_NAMES[7]}, 8 of 8` });

    await last.focus();
    await page.keyboard.press('Enter');
    await expect(last).toHaveAttribute('aria-current', 'true');
    await expect(last).toBeFocused();

    await first.focus();
    await page.keyboard.press(' ');
    await expect(first).toHaveAttribute('aria-current', 'true');
    await expect(first).toBeFocused();
  });

  test.describe('with the third card partly in view', () => {
    // At 900 pixels, a tablet's layout cuts the third card at the window's edge.
    test.use({ viewport: { width: 900, height: 800 } });

    test('brings the card fully into view when the keyboard focuses its link', async ({
      page,
    }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'One window size is enough.');
      await page.goto('/');
      const link = page.getByRole('link', { name: `Learn about ${CAR_NAMES[2]}` });
      await expect(link).toBeVisible();

      // Past the filter's chips and the first two cards' links.
      const presses = FILTER_CHIPS.length + 5;
      for (let press = 0; press < presses; press += 1) await page.keyboard.press('Tab');

      await expect(link).toBeFocused();
      await expectFocusInView(page);
    });

    test('leaves the row where it is when a mouse press focuses the link', async ({
      page,
    }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'A phone has no mouse.');
      await page.goto('/');
      const row = page.getByRole('region', { name: 'Cars' }).getByRole('list');
      const link = page.getByRole('link', { name: `Learn about ${CAR_NAMES[2]}` });
      await expect(link).toBeVisible();

      await link.hover();
      await page.mouse.down();
      await expect(link).toBeFocused();
      // A row that moved now would move the link away from under the pointer before the click.
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );

      expect(await row.evaluate((element) => element.scrollLeft)).toBe(0);
      expect(await page.evaluate(focusOutline)).toMatchObject({ shown: false });
    });
  });
});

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
