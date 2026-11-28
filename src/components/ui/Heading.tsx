import type { ReactNode } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

type Props = { level: 1 | 2; children: ReactNode; style?: StyleProp<TextStyle> };

/** A heading: the heading role on iOS and Android, and `<h1>` or `<h2>` on the web. */
export function Heading({ level, children, style }: Props) {
  // React Native's types leave out aria-level, but React Native Web reads it to choose the
  // element; without it, every heading would be an <h1>. iOS and Android ignore it.
  const levelProps = { 'aria-level': level };

  return (
    <Text role="heading" {...levelProps} style={style}>
      {children}
    </Text>
  );
}
