import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

import { logWarning } from '@/lib/logError';

// The setting is the system's, so every user of the hook shares one subscription to it, from the
// first user's mount to the last one's unmount.
let reduceMotion = false;
const listeners = new Set<() => void>();
let subscription: { remove(): void } | undefined;

function update(enabled: boolean) {
  reduceMotion = enabled;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    let changed = false;
    subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      changed = true;
      update(enabled);
    });
    AccessibilityInfo.isReduceMotionEnabled().then(
      // A change that arrived first is newer than the answer.
      (enabled) => {
        if (!changed) update(enabled);
      },
      (error: unknown) => {
        logWarning(
          'reduce motion',
          `The setting could not be read, so motion stays: ${String(error)}`,
        );
      },
    );
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      subscription?.remove();
      subscription = undefined;
      reduceMotion = false;
    }
  };
}

/**
 * Whether the system asks for reduced motion, such as iOS's Reduce Motion or Android's Remove
 * animations. It is false until the system answers, and when it cannot answer.
 */
export function useReduceMotion(): boolean {
  return useSyncExternalStore(subscribe, () => reduceMotion);
}
