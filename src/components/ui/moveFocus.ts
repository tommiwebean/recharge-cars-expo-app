import { AccessibilityInfo, type HostInstance } from 'react-native';

/** Moves the screen reader's focus to an element, such as a heading after a retry. */
export function moveFocus(element: HostInstance): void {
  AccessibilityInfo.sendAccessibilityEvent(element, 'focus');
}
