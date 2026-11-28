import type { Route } from '@playwright/test';

import { expect, expectNoAxeViolations, test } from './fixtures';

const CARS = '**/api/cars.json';
const CHECK_CONNECTION = 'Check your connection and try again.';
const TRY_LATER = 'The car data is not available right now. Try again later.';

test.describe('the car list', () => {
  test('shows a card for every car, with its heading on one line on a desktop', async ({
    page,
  }, testInfo) => {
    await page.goto('/');

    const headings = page.getByRole('heading', { level: 2 });
    await expect(headings).toHaveCount(8);
    await expect(
      page.getByRole('heading', { level: 2, name: 'XC90 Recharge plug-in hybrid' }),
    ).toBeVisible();
    const firstTitle = await headings.first().textContent();
    expect(firstTitle?.includes('\n')).toBe(testInfo.project.name !== 'desktop');
    await expectNoAxeViolations(page);
  });

  test('shows a skeleton with one named progress indicator while the cars load', async ({
    page,
  }) => {
    await page.route(CARS, () => {
      // Never answers, so the list keeps loading.
    });
    await page.goto('/');

    await expect(page.getByRole('progressbar', { name: 'Loading the cars' })).toBeVisible();
    await expect(page.getByRole('progressbar')).toHaveCount(1);
    await expectNoAxeViolations(page);
  });

  test('announces an empty list in a status region', async ({ page }) => {
    await page.route(CARS, (route) => route.fulfill({ status: 200, json: [] }));
    await page.goto('/');

    await expect(page.getByRole('status')).toHaveText('There are no cars to show.');
    await expectNoAxeViolations(page);
  });

  test.describe('when the cars fail to load', () => {
    test.use({ expectedConsoleError: /Failed to load resource|\[query \["cars"\]\]/ });

    const failures: [failure: string, respond: (route: Route) => Promise<void>, hint: string][] = [
      ['an HTTP 500', (route) => route.fulfill({ status: 500 }), TRY_LATER],
      ['an aborted request', (route) => route.abort(), CHECK_CONNECTION],
      ['invalid JSON', (route) => route.fulfill({ status: 200, body: 'not json' }), TRY_LATER],
    ];

    for (const [failure, respond, hint] of failures) {
      test(`explains ${failure} with what to do next`, async ({ page }) => {
        await page.route(CARS, respond);
        await page.goto('/');

        await expect(page.getByRole('alert')).toContainText(hint);
        await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
        await expectNoAxeViolations(page);
      });
    }

    test('recovers with Try again from the keyboard and moves the focus to the heading', async ({
      page,
    }) => {
      let requests = 0;
      await page.route(CARS, async (route) => {
        requests += 1;
        await (requests === 1 ? route.fulfill({ status: 404 }) : route.continue());
      });
      await page.goto('/');

      await page.getByRole('button', { name: 'Try again' }).focus();
      await page.keyboard.press('Enter');

      await expect(page.getByRole('heading', { level: 1, name: 'Recharge cars' })).toBeFocused();
      await expect(page.getByRole('heading', { level: 2 })).toHaveCount(8);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('shows the skeleton, and the page says that it needs JavaScript', async ({
      page,
      request,
    }) => {
      await page.goto('/');

      await expect(page.getByRole('progressbar', { name: 'Loading the cars' })).toBeVisible();
      // Chromium keeps parsing <noscript> as text when Playwright turns scripts off, so the
      // message is checked in the HTML that a browser without JavaScript would show.
      const html = await (await request.get('/')).text();
      expect(html).toMatch(
        /<noscript><p[^>]*>Recharge cars needs JavaScript to show the cars\.<\/p><\/noscript>/,
      );
    });
  });
});
