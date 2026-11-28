import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(listener: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

/**
 * Whether the browser asks for reduced motion. This reads the media query itself: React Native
 * Web's `AccessibilityInfo` answers true where there is no `matchMedia`, as in jsdom. The
 * pre-rendered page has no browser to ask, so it renders as if there were no preference.
 */
export function useReduceMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
