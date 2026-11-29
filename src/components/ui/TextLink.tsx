import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/theme';

import { hoverFeedback, pressFeedback } from './feedback';
import { inAppLinkRole } from './inAppLinkRole';

type Props = {
  href: Href;
  children: string;
  /** Returns to the screen of `href` that is already on the stack, instead of adding another. */
  dismissTo?: boolean;
};

/**
 * A link to another screen of the app, named by its text. It is underlined, so it does not rely on
 * colour alone (WCAG 1.4.1), and its target is that of a control.
 */
export function TextLink({ href, children, dismissTo = false }: Props) {
  return (
    <Link href={href} asChild role={inAppLinkRole} dismissTo={dismissTo}>
      <Pressable style={styles.target}>
        {(state) => (
          <View style={[styles.inside, hoverFeedback(state), pressFeedback(state)]}>
            <Text style={styles.label}>{children}</Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

// Expo Router's Link with `asChild` rejects an array of styles on its child and drops a style
// function, so the target takes one style object, and the feedback of the pointer and the press
// goes on a view inside it, through Pressable's state.
const styles = StyleSheet.create({
  target: {
    minWidth: theme.sizes.touchTarget,
    minHeight: theme.sizes.touchTarget,
    alignSelf: 'flex-start',
  },
  inside: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  label: {
    ...theme.typography.body,
    color: theme.colors.text.link,
    textDecorationLine: 'underline',
  },
});
