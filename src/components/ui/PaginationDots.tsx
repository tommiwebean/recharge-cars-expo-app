import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { theme } from '@/theme';

import { hoverFeedback, pressFeedback } from './feedback';

// Each platform presents the dots in its own way (WCAG 4.1.2):
// - Android: tabs in a tab list, each selected or not.
// - iOS: React Native gives the tab role no trait there, so VoiceOver would not say that a dot can
//   be pressed. The dots are buttons, each selected or not, as in React Navigation's tab bar.
// - Web: tabs would promise tab panels and arrow keys, so the dots are buttons in a named group,
//   and the dot of the page in view is the current one.
// The dots are not one adjustable element, as iOS's page control is: a dot leads straight to its
// car, and React Native hands VoiceOver's swipe to JavaScript only after VoiceOver has read the
// old value, so the new place could be heard twice.
const semantics = Platform.select({
  ios: {
    group: () => ({}),
    dot: (inView: boolean) => ({ role: 'button', 'aria-selected': inView }) as const,
  },
  web: {
    group: (label: string) => ({ role: 'group', 'aria-label': label }) as const,
    dot: (inView: boolean) => ({ role: 'button', 'aria-current': inView || undefined }) as const,
  },
  default: {
    group: () => ({ role: 'tablist' }) as const,
    dot: (inView: boolean) => ({ role: 'tab', 'aria-selected': inView }) as const,
  },
});

type Props = {
  /** The name of the dots as a group, which the web gives them, as "Choose cars to show". */
  label: string;
  /** What each dot brings into view, as a car's name; a dot's name adds its place, "2 of 8". */
  pages: readonly string[];
  /** The dot of the page in view. */
  activeIndex: number;
  /** Brings the page of a dot into view. */
  onSelect: (index: number) => void;
  /** The place of the dots in their parent, such as a margin. */
  style?: StyleProp<ViewStyle>;
};

/**
 * A dot for each page of a row, centred, which shows the page in view and brings another into view
 * with a single tap (WCAG 2.5.7). Each dot has a target of 24 points (WCAG 2.5.8).
 */
export function PaginationDots({ label, pages, activeIndex, onSelect, style }: Props) {
  return (
    <View
      {...semantics.group(label)}
      // React Native would flatten a view that only gives its children a role, and the tab list
      // with it.
      collapsable={false}
      style={[styles.dots, style]}
    >
      {pages.map((page, index) => (
        <Pressable
          // A dot is its place in the row, so its index is its identity.
          key={index}
          {...semantics.dot(index === activeIndex)}
          aria-label={`${page}, ${index + 1} of ${pages.length}`}
          onPress={() => onSelect(index)}
          style={(state) => [styles.target, hoverFeedback(state), pressFeedback(state)]}
        >
          <View style={[styles.dot, index === activeIndex && styles.active]} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: {
    flexDirection: 'row',
    // Many pages wrap the dots onto another line rather than past the window's edge (WCAG 1.4.10).
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  target: {
    width: theme.sizes.dotTarget,
    height: theme.sizes.dotTarget,
    alignItems: 'center',
    justifyContent: 'center',
    // The round dot gets a round background under the pointer.
    borderRadius: theme.sizes.dotTarget / 2,
  },
  dot: {
    width: theme.sizes.dotInactive,
    height: theme.sizes.dotInactive,
    borderRadius: theme.sizes.dotInactive / 2,
    backgroundColor: theme.colors.indicator.dotInactive,
  },
  active: {
    width: theme.sizes.dotActive,
    height: theme.sizes.dotActive,
    borderRadius: theme.sizes.dotActive / 2,
    backgroundColor: theme.colors.indicator.dotActive,
  },
});
