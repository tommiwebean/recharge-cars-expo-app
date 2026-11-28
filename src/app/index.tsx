import type { GenerateMetadataFunction } from 'expo-router/server';
import { StyleSheet, View } from 'react-native';

import { Heading } from '@/components/ui/Heading';
import { theme } from '@/theme';

const TITLE = 'Recharge cars';

/** The document title in the pre-rendered HTML. It needs neither the request nor the params. */
export const generateMetadata = (() => ({ title: TITLE })) satisfies GenerateMetadataFunction;

export default function HomeRoute() {
  return (
    <View style={styles.screen}>
      <Heading level={1} style={styles.title}>
        {TITLE}
      </Heading>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...theme.typography.heading,
    color: theme.colors.text.primary,
  },
});
