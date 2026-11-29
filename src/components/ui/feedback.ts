import { StyleSheet, type PressableStateCallbackType } from 'react-native';

import { theme } from '@/theme';

/**
 * Whether the pointer is over a control. React Native Web adds `hovered` to Pressable's state, and
 * Expo's types declare it everywhere, but iOS and Android leave it out.
 */
export function isHovered(state: PressableStateCallbackType): boolean {
  return state.hovered === true;
}

/** The background of a control under the pointer, or none. */
export function hoverFeedback(state: PressableStateCallbackType) {
  return isHovered(state) ? styles.hovered : undefined;
}

/** A pressed control shrinks a little instead of dimming, so it keeps its contrast. */
export function pressFeedback(state: PressableStateCallbackType) {
  return state.pressed ? styles.pressed : undefined;
}

const styles = StyleSheet.create({
  hovered: { backgroundColor: theme.colors.decorative.hover },
  pressed: { transform: [{ scale: theme.sizes.pressedScale }] },
});
