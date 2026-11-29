import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChevronSmall } from '@/icons/ChevronSmall';
import { theme } from '@/theme';

import { isHovered, pressFeedback } from './feedback';
import { inAppLinkRole } from './inAppLinkRole';

type Props = {
  href: Href;
  /** The visible label, shown in capitals. */
  label: string;
  /** Words that complete the accessible name after the label, such as "about XC90 Recharge". */
  description?: string;
};

/**
 * A link in the design's style: a label in capitals and the small chevron. Its accessible name
 * starts with the visible label (WCAG 2.5.3), and a description tells links with the same label
 * apart (2.4.4), such as the LEARN link of each car.
 */
export function ChevronLink({ href, label, description }: Props) {
  return (
    <Link href={href} asChild role={inAppLinkRole}>
      <Pressable
        style={styles.target}
        aria-label={description === undefined ? undefined : `${label} ${description}`}
      >
        {(state) => (
          <View style={[styles.inside, pressFeedback(state)]}>
            <Text style={[styles.label, isHovered(state) && styles.underlined]}>{label}</Text>
            <ChevronSmall />
          </View>
        )}
      </Pressable>
    </Link>
  );
}

// Expo Router's Link with `asChild` rejects an array of styles on its child and drops a style
// function, so the target takes one style object, and the feedback of the pointer and the press
// goes inside it, through Pressable's state.
const styles = StyleSheet.create({
  target: {
    minWidth: theme.sizes.touchTarget,
    minHeight: theme.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inside: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  label: {
    ...theme.typography.link,
    color: theme.colors.text.link,
    textTransform: 'uppercase',
  },
  underlined: {
    textDecorationLine: 'underline',
  },
});
