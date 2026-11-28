import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { ChevronSmall } from '@/icons/ChevronSmall';
import { theme } from '@/theme';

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
        <Text style={styles.label}>{label}</Text>
        <ChevronSmall />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
  },
  label: {
    ...theme.typography.link,
    color: theme.colors.text.link,
    textTransform: 'uppercase',
  },
});
