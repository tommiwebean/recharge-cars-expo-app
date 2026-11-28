import { AxeBuilder } from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

/** The WCAG 2.0, 2.1 and 2.2 rules at levels A and AA. */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * The Playwright test, with a page that fails the test on an uncaught error or a `console.error`.
 * React reports a hydration mismatch of the pre-rendered HTML as a console error, so this also
 * catches markup that differs between the static export and the first render in the browser.
 */
export const test = base.extend({
  // The second argument is Playwright's `use`, renamed so that React's hook rules do not take the
  // fixture for a component.
  page: async ({ page }, runTest) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(`Uncaught error: ${error.message}`));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(`console.error: ${message.text()}`);
    });

    await runTest(page);

    expect(errors, 'errors in the browser').toEqual([]);
  },
});

export { expect };

/** Fails with each axe violation of the WCAG A and AA rules, as "rule: targets". */
export async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  expect(
    violations.map(
      ({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`,
    ),
  ).toEqual([]);
}
