import type { ReactNode, Ref } from 'react';
import { Pressable, StyleSheet, View, type HostInstance } from 'react-native';

import { theme } from '@/theme';

import { hoverFeedback, pressFeedback } from './feedback';

type Props = {
  /** The accessible name, which says what the button does, as "Next cars". */
  label: string;
  onPress: () => void;
  /**
   * A disabled button ignores presses and tells assistive technology so. On the web it leaves the
   * focus order, so a screen that disables the button under the focus moves the focus on.
   */
  disabled?: boolean;
  /** The icon, hidden from assistive technology: the label names the button. */
  children?: ReactNode;
  ref?: Ref<HostInstance>;
};

/** A button that shows only an icon, with the target of a control (WCAG 2.5.8). */
export function IconButton({ label, onPress, disabled = false, children, ref }: Props) {
  return (
    <Pressable
      ref={ref}
      role="button"
      aria-label={label}
      disabled={disabled}
      onPress={onPress}
      style={(state) => [styles.button, hoverFeedback(state), pressFeedback(state)]}
    >
      <View aria-hidden>{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: theme.sizes.touchTarget,
    minHeight: theme.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    // The round icon gets a round background under the pointer.
    borderRadius: theme.sizes.touchTarget / 2,
  },
});
