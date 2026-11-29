import type { Locator, Page } from '@playwright/test';

import { theme } from '../src/theme';
import { expect, test } from './fixtures';

/** A colour of the theme as a browser computes it, such as "rgb(245, 245, 245)". */
function rgb(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );
  return `rgb(${red}, ${green}, ${blue})`;
}

const HOVERED = rgb(theme.colors.decorative.hover);
/** A browser computes the scale of a pressed control as a matrix. */
const PRESSED = `matrix(${theme.sizes.pressedScale}, 0, 0, ${theme.sizes.pressedScale}, 0, 0)`;

type Property = 'backgroundColor' | 'transform' | 'textDecorationLine' | 'opacity';

/** A property of an element's computed style. */
function styleOf(locator: Locator, property: Property) {
  return locator.evaluate((element, name) => getComputedStyle(element)[name as Property], property);
}

/**
 * Hovers a control and presses it down, checks what the press shows, and lets go away from the
 * control, so that the press does not complete.
 */
async function pressWithoutReleasing(page: Page, control: Locator, shrinks: Locator) {
  await control.hover();
  await page.mouse.down();
  await expect.poll(() => styleOf(shrinks, 'transform')).toBe(PRESSED);
  // A pressed control does not dim, so its text and indicators keep their contrast.
  expect(await styleOf(shrinks, 'opacity')).toBe('1');
  await page.mouse.move(0, 0);
  await page.mouse.up();
}

/** The filter's chip of a body type. */
function chip(page: Page, name: string) {
  return page.getByRole('group', { name: 'Filter by body type' }).getByRole('button', { name });
}

test.describe('pointer feedback', () => {
  test.skip(({ isMobile }) => isMobile, 'A phone has no pointer to hover with.');

  test('a chip gets a light background under the pointer and shrinks while pressed', async ({
    page,
  }) => {
    await page.goto('/');

    await chip(page, 'SUV').hover();
    await expect.poll(() => styleOf(chip(page, 'SUV'), 'backgroundColor')).toBe(HOVERED);
    await pressWithoutReleasing(page, chip(page, 'SUV'), chip(page, 'SUV'));
  });

  test('a card’s link underlines its label under the pointer and shrinks while pressed', async ({
    page,
  }) => {
    await page.goto('/');
    const link = page.getByRole('link', { name: 'Learn about XC90 Recharge plug-in hybrid' });

    await link.hover();
    await expect
      .poll(() => styleOf(link.getByText('Learn'), 'textDecorationLine'))
      .toBe('underline');
    await pressWithoutReleasing(page, link, link.locator(':scope > div'));
  });

  test('the previous and next buttons get a light background under the pointer and shrink while pressed', async ({
    page,
  }) => {
    await page.goto('/');
    const next = page.getByRole('button', { name: 'Next cars' });

    await next.hover();
    await expect.poll(() => styleOf(next, 'backgroundColor')).toBe(HOVERED);
    await pressWithoutReleasing(page, next, next);
  });

  test('“Back to all cars” gets a light background under the pointer and shrinks while pressed', async ({
    page,
  }) => {
    await page.goto('/learn/xc90-recharge');
    const link = page.getByRole('link', { name: 'Back to all cars' });
    const inside = link.locator(':scope > div');

    await link.hover();
    await expect.poll(() => styleOf(inside, 'backgroundColor')).toBe(HOVERED);
    await pressWithoutReleasing(page, link, inside);
  });

  test.describe('in a narrow window', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('a pagination dot gets a light background under the pointer and shrinks while pressed', async ({
      page,
    }) => {
      await page.goto('/');
      const dot = page.getByRole('button', { name: 'XC60 Recharge plug-in hybrid, 2 of 8' });

      await dot.hover();
      await expect.poll(() => styleOf(dot, 'backgroundColor')).toBe(HOVERED);
      await pressWithoutReleasing(page, dot, dot);
    });
  });

  test.describe('when the cars fail to load', () => {
    test.use({ expectedConsoleError: /status of 500|\[query \["cars"\]\]/ });

    test('Try again gets a light background under the pointer and shrinks while pressed', async ({
      page,
    }) => {
      await page.route('**/api/cars.json', (route) => route.fulfill({ status: 500 }));
      await page.goto('/');
      const retry = page.getByRole('button', { name: 'Try again' });

      await retry.hover();
      await expect.poll(() => styleOf(retry, 'backgroundColor')).toBe(HOVERED);
      await pressWithoutReleasing(page, retry, retry);
    });
  });
});

/** Records every opacity that an element shows from now on, in `window.opacities`. */
async function recordOpacities(element: Locator) {
  await element.evaluate((node) => {
    const opacities: string[] = [];
    Object.assign(window, { opacities });
    new MutationObserver(() => opacities.push(getComputedStyle(node).opacity)).observe(node, {
      attributes: true,
      attributeFilter: ['style'],
    });
  });
}

function recordedOpacities(page: Page) {
  return page.evaluate(() => (window as unknown as { opacities: string[] }).opacities);
}

/** The view around the carousel, which a new result of the filter fades in with. */
function carousel(page: Page) {
  return page.getByRole('region', { name: 'Cars' }).locator('..');
}

test.describe('motion', () => {
  test.describe('when the system has no preference', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('the skeleton pulses while the cars load, without asking for a native driver', async ({
      page,
    }) => {
      const warnings: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'warning') warnings.push(message.text());
      });
      // A request that never answers keeps the skeleton on the page.
      await page.route('**/api/cars.json', () => {});
      await page.goto('/');
      const skeleton = page.getByRole('progressbar', { name: 'Loading the cars' });

      await expect.poll(() => styleOf(skeleton, 'opacity')).not.toBe('1');
      expect(warnings.filter((text) => text.includes('useNativeDriver'))).toEqual([]);
    });

    test('a new result of the filter fades in', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('region', { name: 'Cars' }).getByRole('listitem')).toHaveCount(8);
      await recordOpacities(carousel(page));

      await chip(page, 'Sedan').click();

      await expect.poll(() => styleOf(carousel(page), 'opacity')).toBe('1');
      const opacities = await recordedOpacities(page);
      expect(opacities.some((opacity) => Number(opacity) < 1)).toBe(true);
    });
  });

  test.describe('when the system asks for reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the skeleton stays still', async ({ page }) => {
      await page.route('**/api/cars.json', () => {});
      await page.goto('/');
      const skeleton = page.getByRole('progressbar', { name: 'Loading the cars' });
      await expect(skeleton).toBeVisible();

      // Longer than a beat of the pulse.
      await page.waitForTimeout(theme.motion.pulse);

      expect(await styleOf(skeleton, 'opacity')).toBe('1');
    });

    test('a new result of the filter shows at once', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('region', { name: 'Cars' }).getByRole('listitem')).toHaveCount(8);
      await recordOpacities(carousel(page));

      await chip(page, 'Sedan').click();

      await expect(page.getByRole('region', { name: 'Cars' }).getByRole('listitem')).toHaveCount(2);
      expect(await recordedOpacities(page)).toEqual([]);
      expect(await styleOf(carousel(page), 'opacity')).toBe('1');
    });
  });
});
