import type { Page } from '@playwright/test';

import { expect, expectNoAxeViolations, test } from './fixtures';

/** The carousel's cards, in the region that holds them. */
function cards(page: Page) {
  return page.getByRole('region', { name: 'Cars' }).getByRole('listitem');
}

/** How many cards the window shows whole, and how many it cuts at its right edge. */
function visibleCards(page: Page) {
  return cards(page).evaluateAll((items) => {
    const edges = items.map((item) => item.getBoundingClientRect());
    return {
      whole: edges.filter(({ left, right }) => left >= 0 && right <= window.innerWidth).length,
      cut: edges.filter(({ left, right }) => left < window.innerWidth && right > window.innerWidth)
        .length,
    };
  });
}

test.describe('the carousel', () => {
  test('lists the cars in a region named "Cars"', async ({ page }) => {
    await page.goto('/');

    const region = page.getByRole('region', { name: 'Cars' });
    await expect(region.getByRole('list')).toHaveCount(1);
    await expect(cards(page)).toHaveCount(8);
    await expectNoAxeViolations(page);
  });

  test('shows four whole cards on a desktop, and one card and the edge of the next on a phone', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(8);

    await expect
      .poll(() => visibleCards(page))
      .toEqual(testInfo.project.name === 'desktop' ? { whole: 4, cut: 0 } : { whole: 1, cut: 1 });
  });

  test('brings a card to its stop when the row is scrolled part of the way', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const row = page.getByRole('region', { name: 'Cars' }).getByRole('list');
    await expect(cards(page)).toHaveCount(8);

    // React Native Web replaces the element's scrollTo with React Native's scrollTo({ x }), so the
    // check sets scrollLeft, as a scroll by the user would.
    await row.evaluate((element) => {
      element.scrollLeft = 200;
    });

    // The second card's stop is one card and one gap from the start: 290 + 24 on a desktop and
    // 290 + 16 on a phone, which leaves the row's padding in front of the card.
    const stop = testInfo.project.name === 'desktop' ? 314 : 306;
    await expect.poll(() => row.evaluate((element) => element.scrollLeft)).toBeCloseTo(stop, 0);
  });
});
