import { contrastRatio } from '../contrast';

describe('contrastRatio', () => {
  it('gives 21:1 for black on white and 1:1 for a colour on itself', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#707070', '#707070')).toBe(1);
  });

  it('does not depend on which colour is in front', () => {
    expect(contrastRatio('#ffffff', '#1c6bba')).toBe(contrastRatio('#1c6bba', '#ffffff'));
  });

  it('tells apart the greys on each side of the 4.5:1 minimum for text on white', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });

  it.each([
    ['red', '#ff0000', 4],
    ['green', '#00ff00', 1.37],
    ['blue', '#0000ff', 8.59],
  ])('weighs each channel as WCAG does: %s on white', (_name, colour, ratio) => {
    expect(contrastRatio(colour, '#ffffff')).toBeCloseTo(ratio, 2);
  });

  it('reads the hex digits in either case', () => {
    expect(contrastRatio('#1C6BBA', '#FFFFFF')).toBe(contrastRatio('#1c6bba', '#ffffff'));
  });

  it.each(['#fff', 'white', '#gggggg', '1c6bba'])(
    'rejects %s, which is not a #rrggbb colour',
    (colour) => {
      expect(() => contrastRatio(colour, '#ffffff')).toThrow(
        `Expected a #rrggbb colour, got ${colour}`,
      );
    },
  );
});
