import type { Page } from '@playwright/test';

import { expect, expectNoAxeViolations, test } from './fixtures';

/** The carousel's cards, in the region that holds them. */
function cards(page: Page) {
  return page.getByRole('region', { name: 'Cars' }).getByRole('listitem');
}

/** The filter's chips, in a group named for what they choose. */
function chip(page: Page, name: string) {
  return page.getByRole('group', { name: 'Filter by body type' }).getByRole('button', { name });
}

/** A status region that says what the filter shows. */
function status(page: Page, text: string) {
  return page.getByRole('status').filter({ hasText: text });
}

test.describe('the body type filter', () => {
  test('offers All and the body types of the cars, in their order, with All chosen', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('group', { name: 'Filter by body type' }).getByRole('button'),
    ).toHaveText(['All', 'SUV', 'Estate', 'Sedan']);
    await expect(chip(page, 'All')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'SUV')).toHaveAttribute('aria-pressed', 'false');
    await expect(cards(page)).toHaveCount(8);
    await expect(status(page, 'Showing')).toHaveCount(0);
  });

  test('filters with Enter and Space, keeps the focus on the chip and says what it shows', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(8);

    await chip(page, 'Sedan').focus();
    await page.keyboard.press('Enter');

    await expect(chip(page, 'Sedan')).toBeFocused();
    await expect(chip(page, 'Sedan')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'All')).toHaveAttribute('aria-pressed', 'false');
    await expect(cards(page)).toHaveCount(2);
    await expect(status(page, 'Showing 2 Sedan cars')).toHaveCount(1);
    await expectNoAxeViolations(page);

    await chip(page, 'All').focus();
    await page.keyboard.press(' ');

    await expect(chip(page, 'All')).toBeFocused();
    await expect(cards(page)).toHaveCount(8);
    await expect(status(page, 'Showing all 8 cars')).toHaveCount(1);
  });

  test('starts the carousel again at its first card, at the width it has measured', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const row = () => page.getByRole('region', { name: 'Cars' }).getByRole('list');
    await expect(cards(page)).toHaveCount(8);
    await row().evaluate((element) => {
      element.scrollLeft = 600;
    });
    await expect.poll(() => row().evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);

    await chip(page, 'SUV').click();

    await expect(cards(page)).toHaveCount(4);
    expect(await row().evaluate((element) => element.scrollLeft)).toBe(0);
    // A desktop shows the four SUVs whole, and a phone one and the edge of the next.
    const desktop = testInfo.project.name === 'desktop';
    await expect(page.getByRole('button', { name: 'Next cars' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: / of 4$/ })).toHaveCount(desktop ? 0 : 4);
  });
});
