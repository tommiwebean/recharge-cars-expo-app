import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

type Props = { children: ReactNode };

/**
 * Content for assistive technology only, such as the heading of a screen whose design shows none.
 * It stays in the accessibility tree inside a view of a single point that clips it, rather than
 * being made transparent, which iOS treats as hidden.
 */
export function VisuallyHidden({ children }: Props) {
  return <View style={styles.hidden}>{children}</View>;
}

const styles = StyleSheet.create({
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
  },
});
