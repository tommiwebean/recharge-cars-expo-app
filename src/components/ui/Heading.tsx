import type { ReactNode, Ref } from 'react';
import { Text, type HostInstance, type StyleProp, type TextStyle } from 'react-native';

type Props = {
  level: 1 | 2;
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  /** For a screen that moves the focus to the heading, such as after a retry. */
  ref?: Ref<HostInstance>;
};

/** A heading: the heading role on iOS and Android, and `<h1>` or `<h2>` on the web. */
export function Heading({ level, children, style, ref }: Props) {
  // React Native's types leave out aria-level and, on Text, tabIndex; React Native Web reads both.
  // aria-level chooses the element, so every heading is not an <h1>. A heading with a ref is a
  // focus target, and tabIndex -1 lets the web focus it without adding a tab stop. iOS and Android
  // ignore both.
  const webProps =
    ref === undefined ? { 'aria-level': level } : { 'aria-level': level, tabIndex: -1 };

  return (
    <Text ref={ref} role="heading" {...webProps} style={style}>
      {children}
    </Text>
  );
}
