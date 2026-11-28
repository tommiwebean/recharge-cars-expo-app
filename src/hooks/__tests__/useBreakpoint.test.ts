import { breakpointFor } from '../useBreakpoint';

describe('breakpointFor', () => {
  it.each([
    [0, 'sm'],
    [390, 'sm'],
    [767, 'sm'],
    [768, 'md'],
    [1023, 'md'],
    [1024, 'lg'],
    [1440, 'lg'],
  ] as const)('places a window %i points wide in %s', (width, breakpoint) => {
    expect(breakpointFor(width)).toBe(breakpoint);
  });
});
