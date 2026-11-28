import type { ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';

import { logError } from '@/lib/logError';
import { theme } from '@/theme';

import { DocumentTitle } from './DocumentTitle';
import { Button } from './ui/Button';
import { Heading } from './ui/Heading';
import { TextScreen } from './ui/TextScreen';

const TITLE = 'Something went wrong';

/**
 * What the root error boundary shows when a screen fails to render: an explanation and Try again,
 * instead of a crash on iOS and Android or a blank page on the web.
 */
export function ErrorScreen({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    logError('screen', error);
  }, [error]);

  return (
    <TextScreen>
      <DocumentTitle title={TITLE} />
      <Heading level={1} style={styles.heading}>
        {TITLE}
      </Heading>
      <Text style={styles.body}>This page could not be shown. Try again, or come back later.</Text>
      <Button
        label="Try again"
        onPress={() => {
          void retry();
        }}
      />
    </TextScreen>
  );
}

const styles = StyleSheet.create({
  heading: { ...theme.typography.heading, color: theme.colors.text.primary },
  body: { ...theme.typography.body, color: theme.colors.text.primary },
});
