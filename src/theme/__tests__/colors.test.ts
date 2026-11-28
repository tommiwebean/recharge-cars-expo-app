import { theme } from '..';
import { contrastRatio } from '../contrast';

const { background, text, indicator } = theme.colors;

describe('theme colours', () => {
  it.each(Object.entries(text))(
    '%s text has at least 4.5:1 against the background (WCAG 1.4.3)',
    (_name, colour) => {
      expect(contrastRatio(colour, background)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(Object.entries(indicator))(
    'the %s indicator has at least 3:1 against the background (WCAG 1.4.11)',
    (_name, colour) => {
      expect(contrastRatio(colour, background)).toBeGreaterThanOrEqual(3);
    },
  );
});
