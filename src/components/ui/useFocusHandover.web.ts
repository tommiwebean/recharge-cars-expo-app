import { useCallback, useLayoutEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

// A type-only import: on the web, './useFocusHandover' would otherwise resolve to this file.
import type { HandOverFocus } from './useFocusHandover';

/**
 * On the web a disabled button leaves the focus order, and the browser drops its focus to the
 * page (WCAG 2.4.3). The control that takes the focus over may itself be disabled until the same
 * update, as Previous cars is in a row of two stops, so the handover waits for the render that
 * disables the pressed button.
 */
export function useFocusHandover(): HandOverFocus {
  const pending = useRef<{ from: HostInstance; to: HostInstance } | null>(null);

  useLayoutEffect(() => {
    const handover = pending.current;
    if (handover === null || !isDisabled(handover.from)) return;
    pending.current = null;
    // The focus is still on the disabled button, or the browser has dropped it to the page. A focus
    // that the user has moved on stays where it is.
    const focused: unknown = document.activeElement;
    if (focused === handover.from || focused === document.body) handover.to.focus();
  });

  return useCallback((from: HostInstance, to: HostInstance) => {
    // Only a press that had the focus hands it over: a click does not focus a button in every
    // browser.
    const focused: unknown = document.activeElement;
    if (focused === from) pending.current = { from, to };
  }, []);
}

/** Whether a button is disabled. On the web, React Native's host instance is the DOM element. */
function isDisabled(button: HostInstance) {
  return Element.prototype.hasAttribute.call(button, 'disabled');
}
