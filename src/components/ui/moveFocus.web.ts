import type { HostInstance } from 'react-native';

/**
 * Moves the focus to an element, such as a heading after a retry. React Native Web has no
 * accessibility events, so this is the browser's focus; an element that is not a control needs
 * `tabIndex={-1}` to take it, as `Heading` sets when it has a ref.
 */
export function moveFocus(element: HostInstance): void {
  element.focus();
}
