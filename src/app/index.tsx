import type { GenerateMetadataFunction } from 'expo-router/server';
import { StyleSheet, View } from 'react-native';

import { DocumentTitle } from '@/components/DocumentTitle';
import { Heading } from '@/components/ui/Heading';
import { theme } from '@/theme';

const TITLE = 'Recharge cars';

/** The document title in the pre-rendered HTML. It needs neither the request nor the params. */
export const generateMetadata = (() => ({ title: TITLE })) satisfies GenerateMetadataFunction;

export default function HomeRoute() {
  return (
    <View style={styles.screen}>
      {/* generateMetadata only titles the pre-rendered page; this keeps the title right when the
          browser returns here from another page. */}
      <DocumentTitle title={TITLE} />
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
