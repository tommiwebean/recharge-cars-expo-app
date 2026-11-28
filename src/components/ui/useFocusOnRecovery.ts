import { useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { moveFocus } from './moveFocus';

type LoadStatus = 'loading' | 'error' | 'success';

/**
 * A ref for the heading that takes the focus when a screen recovers from a load error. Try again
 * disappears with the error, so the focus would otherwise fall back to the start of the page
 * (WCAG 2.4.3); on the heading, a screen reader also tells the user that the retry worked.
 */
export function useFocusOnRecovery(status: LoadStatus) {
  const target = useRef<HostInstance>(null);
  const previous = useRef(status);

  useEffect(() => {
    if (previous.current === 'error' && status === 'success' && target.current !== null) {
      moveFocus(target.current);
    }
    previous.current = status;
  }, [status]);

  return target;
}
