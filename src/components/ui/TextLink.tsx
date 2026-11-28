import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

import { inAppLinkRole } from './inAppLinkRole';

type Props = { href: Href; children: string };

/**
 * A link to another screen of the app, named by its text. It is underlined, so it does not rely on
 * colour alone (WCAG 1.4.1), and its target is that of a control.
 */
export function TextLink({ href, children }: Props) {
  return (
    <Link href={href} asChild role={inAppLinkRole}>
      <Pressable style={styles.target}>
        <Text style={styles.label}>{children}</Text>
      </Pressable>
    </Link>
  );
}

// Each element takes one style object: Expo Router's Link with `asChild` rejects an array of styles
// on its child.
const styles = StyleSheet.create({
  target: {
    minWidth: theme.sizes.touchTarget,
    minHeight: theme.sizes.touchTarget,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  label: {
    ...theme.typography.body,
    color: theme.colors.text.link,
    textDecorationLine: 'underline',
  },
});
