import { useWindowDimensions } from 'react-native';

import { theme } from '@/theme';

/** A window's width class: phones, tablets (`md`) and desktops (`lg`). */
type Breakpoint = 'sm' | 'md' | 'lg';

export function breakpointFor(width: number): Breakpoint {
  if (width >= theme.breakpoints.lg) return 'lg';
  if (width >= theme.breakpoints.md) return 'md';
  return 'sm';
}

/**
 * The width class of the window. The pre-rendered web page has no window, so render nothing that
 * depends on this before the data has loaded (the hydration rule in AGENTS.md).
 */
export function useBreakpoint(): Breakpoint {
  return breakpointFor(useWindowDimensions().width);
}
