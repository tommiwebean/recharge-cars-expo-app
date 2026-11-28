import { AccessibilityInfo } from 'react-native';

/**
 * Has the screen reader say a message that appeared without moving the focus (WCAG 4.1.3). On iOS
 * it waits until VoiceOver has finished what it is saying; Android announces it at once.
 */
export function announce(message: string): void {
  AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
}
