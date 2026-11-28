import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/theme';

// A type-only import: on the web, './StatusMessage' would otherwise resolve to this file.
import type { StatusMessageProps } from './StatusMessage';

/**
 * A status region that is there from the start and empty until there is a message: browsers
 * announce text that arrives in a region already on the page, not a region inserted with its text
 * (WCAG 4.1.3).
 */
export function StatusMessage({ message }: StatusMessageProps) {
  return (
    <View role="status">
      {message === undefined ? null : <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  message: { ...theme.typography.body, color: theme.colors.text.primary },
});
