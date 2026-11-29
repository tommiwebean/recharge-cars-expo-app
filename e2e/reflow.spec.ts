import type { Page } from '@playwright/test';

import { expect, expectNoAxeViolations, test } from './fixtures';

/**
 * WCAG 1.4.12's text spacing: line height 1.5 times the font size, paragraphs 2 times apart,
 * letters 0.12 and words 0.16 times.
 */
const TEXT_SPACING = `
  * {
    line-height: 1.5 !important;
    letter-spacing: 0.12em !important;
    word-spacing: 0.16em !important;
  }
  p {
    margin-bottom: 2em !important;
  }
`;

/** The pages of the app and how to reach each settled state, with the text that shows it. */
const PAGES = [
  { name: 'the car list', path: '/', shows: 'XC90 Recharge' },
  { name: 'a car page', path: '/learn/xc90-recharge', shows: 'Back to all cars' },
  { name: 'the not-found page', path: '/+not-found', shows: 'Page not found' },
] as const;

/** How many pixels wider than the window the page is: above 0, it scrolls sideways. */
function sidewaysScroll(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

/**
 * The texts that an element which hides its overflow cuts, as "text: pixels cut": the text's own
 * element, such as a text of fixed height, or any element around it. A scroll view can bring what
 * it holds into its view, so above a scroll view, its view is what has to show in that direction:
 * a scroll view that is itself cut hides what lies under the cut at every scroll position. Content
 * for assistive technology only sits in a box of 1 pixel on purpose and is left out.
 */
function cutTexts(page: Page) {
  return page.evaluate(() => {
    const hides = (overflow: string) => overflow === 'hidden' || overflow === 'clip';
    const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll';
    const cut: string[] = [];
    const range = document.createRange();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? '';
      const element = node.parentElement;
      if (text === '' || element === null) continue;
      // Where the text lays out, even beyond an element that hides it.
      range.selectNodeContents(node);
      const textBox = range.getBoundingClientRect();
      if (textBox.width === 0 || textBox.height === 0) continue;
      let { left, right, top, bottom } = textBox;
      for (let parent: Element | null = element; parent !== null; parent = parent.parentElement) {
        const view = parent.getBoundingClientRect();
        if (view.width <= 1 && view.height <= 1) break;
        const { overflowX, overflowY } = getComputedStyle(parent);
        const pixels = Math.max(
          hides(overflowX) ? Math.max(view.left - left, right - view.right) : 0,
          hides(overflowY) ? Math.max(view.top - top, bottom - view.bottom) : 0,
        );
        if (pixels > 0.5) {
          cut.push(`${text}: ${Math.round(pixels)}`);
          break;
        }
        if (scrolls(overflowX)) [left, right] = [view.left, view.right];
        if (scrolls(overflowY)) [top, bottom] = [view.top, view.bottom];
      }
    }
    return cut;
  });
}

test.describe('reflow at 320 × 256 CSS pixels (WCAG 1.4.10)', () => {
  test.use({ viewport: { width: 320, height: 256 } });
  test.skip(({ isMobile }) => isMobile, 'One window of this size is enough.');

  for (const { name, path, shows } of PAGES) {
    test(`${name} neither scrolls sideways nor cuts text`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByText(shows).first()).toBeVisible();

      expect(await sidewaysScroll(page)).toBeLessThan(1);
      // A vertical scroll view hides what is wider than itself, which the page would not show as
      // scrolling sideways.
      expect(await cutTexts(page)).toEqual([]);
      await expectNoAxeViolations(page);
    });
  }

  test.describe('when the cars fail to load', () => {
    test.use({ expectedConsoleError: /status of 500|\[query \["cars"\]\]/ });

    test('the error neither scrolls sideways nor cuts text', async ({ page }) => {
      await page.route('**/api/cars.json', (route) => route.fulfill({ status: 500 }));
      await page.goto('/');
      await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();

      expect(await sidewaysScroll(page)).toBeLessThan(1);
      expect(await cutTexts(page)).toEqual([]);
    });
  });
});

test.describe('text spacing (WCAG 1.4.12)', () => {
  for (const { name, path, shows } of PAGES) {
    test(`cuts no text on ${name}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByText(shows).first()).toBeVisible();

      await page.addStyleTag({ content: TEXT_SPACING });

      expect(await cutTexts(page)).toEqual([]);
    });
  }

  test.describe('when the cars fail to load', () => {
    test.use({ expectedConsoleError: /status of 500|\[query \["cars"\]\]/ });

    test('cuts no text in the error', async ({ page }) => {
      await page.route('**/api/cars.json', (route) => route.fulfill({ status: 500 }));
      await page.goto('/');
      await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();

      await page.addStyleTag({ content: TEXT_SPACING });

      expect(await cutTexts(page)).toEqual([]);
    });
  });
});
