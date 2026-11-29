import { Animated, StyleSheet, View } from 'react-native';

import { usePulse } from '@/hooks/usePulse';
import { theme } from '@/theme';

/** As many cards as the widest window shows; a narrower one clips the rest. */
const CARDS = 4;

/**
 * The car list while it loads, shaped like the cards, and pulsing gently unless the system asks for
 * reduced motion. Its cards have a fixed width and the row is clipped rather than scrollable, so the
 * pre-rendered page matches the first render in the browser whatever the window's width. Assistive
 * technology gets one named progress indicator instead of the shapes.
 */
export function CarsSkeleton() {
  const opacity = usePulse();

  return (
    <Animated.View
      accessible
      role="progressbar"
      aria-label="Loading the cars"
      style={[styles.row, { opacity }]}
    >
      {Array.from({ length: CARDS }, (_, index) => (
        <View key={index} aria-hidden style={styles.card}>
          <View style={styles.bodyType} />
          <View style={styles.title} />
          <View style={styles.image} />
          <View style={styles.links} />
        </View>
      ))}
    </Animated.View>
  );
}

const shape = { backgroundColor: theme.colors.decorative.placeholder } as const;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    overflow: 'hidden',
  },
  card: {
    width: theme.sizes.cardWidth,
    gap: theme.spacing.sm,
  },
  bodyType: { ...shape, width: 40, height: theme.typography.eyebrow.lineHeight },
  title: { ...shape, width: '70%', height: theme.typography.title.lineHeight * 2 },
  image: { ...shape, width: '100%', aspectRatio: 4 / 3 },
  links: { ...shape, alignSelf: 'center', width: '60%', height: theme.sizes.touchTarget },
});
