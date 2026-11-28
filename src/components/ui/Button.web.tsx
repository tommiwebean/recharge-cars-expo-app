import type { CSSProperties } from 'react';
import { StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

// A type-only import: on the web, './Button' would otherwise resolve to this file.
import type { ButtonProps } from './Button';

const BUTTON: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  alignSelf: 'flex-start',
  boxSizing: 'border-box',
  minWidth: theme.sizes.touchTarget,
  minHeight: theme.sizes.touchTarget,
  padding: `0 ${theme.spacing.lg}px`,
  border: `1px solid ${theme.colors.text.primary}`,
  background: 'none',
  cursor: 'pointer',
};

const BUSY_BUTTON: CSSProperties = {
  ...BUTTON,
  borderColor: theme.colors.text.secondary,
  cursor: 'default',
};

/**
 * A plain `<button>` on the web. While busy it is `aria-disabled` and keeps its focus (WCAG 2.4.3),
 * which React Native Web cannot render: its Pressable replaces `aria-disabled` with its own
 * `disabled`, and a disabled button gets the native `disabled` attribute and leaves the focus
 * order.
 */
export function Button({ label, onPress, busy = false, busyLabel = label }: ButtonProps) {
  return (
    <button
      type="button"
      aria-disabled={busy}
      aria-busy={busy}
      onClick={() => {
        if (!busy) onPress();
      }}
      style={busy ? BUSY_BUTTON : BUTTON}
    >
      <Text style={busy ? styles.busyLabel : styles.label}>{busy ? busyLabel : label}</Text>
    </button>
  );
}

const styles = StyleSheet.create({
  label: { ...theme.typography.link, color: theme.colors.text.primary },
  busyLabel: { ...theme.typography.link, color: theme.colors.text.secondary },
});
