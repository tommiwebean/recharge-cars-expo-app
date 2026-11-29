import { Pressable, StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

import { pressFeedback } from './feedback';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  /** While busy, the button ignores presses, keeps its focus and shows `busyLabel`. */
  busy?: boolean;
  busyLabel?: string;
};

/**
 * A button with the target of a control. While busy it is `aria-disabled` rather than `disabled`:
 * a disabled control drops out of the focus order on the web, and the focus has to stay where the
 * user left it while a retry runs (WCAG 2.4.3). React Native's `aria-disabled` does not block a
 * press, so the button ignores presses itself.
 */
export function Button({ label, onPress, busy = false, busyLabel = label }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={busy}
      aria-busy={busy}
      onPress={() => {
        if (!busy) onPress();
      }}
      // A busy button ignores presses, so it does not shrink either.
      style={(state) => (busy ? styles.busyButton : [styles.button, pressFeedback(state)])}
    >
      <Text style={busy ? styles.busyLabel : styles.label}>{busy ? busyLabel : label}</Text>
    </Pressable>
  );
}

const button = {
  minWidth: theme.sizes.touchTarget,
  minHeight: theme.sizes.touchTarget,
  alignSelf: 'flex-start',
  justifyContent: 'center',
  paddingHorizontal: theme.spacing.lg,
  borderWidth: 1,
  borderColor: theme.colors.text.primary,
} as const;

const label = { ...theme.typography.link, color: theme.colors.text.primary } as const;

const styles = StyleSheet.create({
  button,
  busyButton: { ...button, borderColor: theme.colors.text.secondary },
  label,
  busyLabel: { ...label, color: theme.colors.text.secondary },
});
