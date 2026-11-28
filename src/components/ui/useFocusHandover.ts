import type { HostInstance } from 'react-native';

/** Hands the focus from a button that a press is about to disable to another control. */
export type HandOverFocus = (from: HostInstance, to: HostInstance) => void;

/**
 * For a press that disables its own button, such as Next cars at the end of the row. iOS and
 * Android keep a screen reader on a disabled button, so there is nothing to hand over; the web
 * version moves the browser's focus.
 */
export function useFocusHandover(): HandOverFocus {
  return keepFocus;
}

function keepFocus() {
  // The screen reader stays on the disabled button.
}
