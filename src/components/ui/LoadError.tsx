import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/theme';

import { announce } from './announce';
import { Button } from './Button';

type Props = {
  /** What failed, such as "The cars could not be loaded." */
  message: string;
  /** What to do next, such as "Check your connection and try again." */
  hint: string;
  /** Whether a retry is running. */
  retrying: boolean;
  onRetry: () => void;
};

/**
 * A failed load: what failed, what to do next and a Try again button. While a retry runs, the
 * error stays on screen and the button keeps its focus (WCAG 2.4.3). Screen readers hear the error
 * when it appears and again when a retry fails (WCAG 4.1.3).
 */
export function LoadError({ message, hint, retrying, onRetry }: Props) {
  // iOS and Android ignore the alert role, so they get an announcement instead.
  useEffect(() => {
    if (!retrying) announce(`${message} ${hint}`);
  }, [message, hint, retrying]);

  return (
    <View style={styles.error}>
      {/* The alert is a new element after every attempt, so browsers announce a failed retry too. */}
      <View
        key={retrying ? 'retrying' : 'failed'}
        role={retrying ? undefined : 'alert'}
        style={styles.text}
      >
        <Text style={styles.message}>{message}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
      <Button label="Try again" busyLabel="Trying again…" busy={retrying} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  error: { gap: theme.spacing.md },
  text: { gap: theme.spacing.xs },
  message: { ...theme.typography.body, fontWeight: '700', color: theme.colors.text.primary },
  hint: { ...theme.typography.body, color: theme.colors.text.primary },
});
