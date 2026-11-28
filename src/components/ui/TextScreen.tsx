import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { theme } from '@/theme';

type Props = { children: ReactNode };

/**
 * A screen of text: the page's main landmark, clear of the notch and the system bars, in a column
 * of readable width. It scrolls when large text needs more room (WCAG 1.4.4), and nothing in it
 * depends on the window width, so the pre-rendered web page matches its first render.
 */
export function TextScreen({ children }: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView role="main">
        <View style={styles.column}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // The stack paints its screens, but the root error boundary shows a text screen outside it.
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  column: {
    width: '100%',
    maxWidth: theme.sizes.readableWidth,
    alignSelf: 'center',
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
});
