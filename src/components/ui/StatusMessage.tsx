import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

import { announce } from './announce';

export type StatusMessageProps = {
  /** The message to show and announce, or none while there is nothing to say. */
  message: string | undefined;
};

/**
 * A message that appears without moving the focus, such as an empty result (WCAG 4.1.3). iOS and
 * Android have no status role, so the screen reader is told when the message appears.
 */
export function StatusMessage({ message }: StatusMessageProps) {
  useEffect(() => {
    if (message !== undefined) announce(message);
  }, [message]);

  return message === undefined ? null : <Text style={styles.message}>{message}</Text>;
}

const styles = StyleSheet.create({
  message: { ...theme.typography.body, color: theme.colors.text.primary },
});
