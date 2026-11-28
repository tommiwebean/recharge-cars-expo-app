import type { CSSProperties, ReactNode } from 'react';

type Props = { children: ReactNode };

/**
 * The sr-only technique: the content stays in the document and the accessibility tree, clipped to
 * a single pixel. It is a plain `<div>`, because React Native's style types have no `clip`.
 */
const SR_ONLY: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

/** Content for assistive technology only, such as the heading of a screen whose design shows none. */
export function VisuallyHidden({ children }: Props) {
  return <div style={SR_ONLY}>{children}</div>;
}
