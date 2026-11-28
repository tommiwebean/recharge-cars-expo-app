import { useWindowDimensions } from 'react-native';

import { breakpointFor } from '@/theme/breakpoints';

/**
 * The width class of the window. The pre-rendered web page has no window, so render nothing that
 * depends on this before the data has loaded (the hydration rule in AGENTS.md).
 */
export function useBreakpoint() {
  return breakpointFor(useWindowDimensions().width);
}
