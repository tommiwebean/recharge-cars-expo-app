import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { CSSProperties, PropsWithChildren } from 'react';

import { theme } from '@/theme';

const { focusRing } = theme.sizes;

/**
 * The focus ring of every focusable element (WCAG 2.4.7). Browsers match `:focus-visible` when the
 * keyboard moves the focus, not when a mouse press does.
 */
const FOCUS_RING = `:focus-visible {
  outline: ${focusRing.width}px solid ${theme.colors.indicator.focusRing};
  outline-offset: ${focusRing.offset}px;
}`;

const NOSCRIPT: CSSProperties = {
  margin: 0,
  padding: theme.spacing.lg,
  fontFamily: 'system-ui, sans-serif',
  fontSize: theme.typography.body.fontSize,
  lineHeight: `${theme.typography.body.lineHeight}px`,
  color: theme.colors.text.primary,
};

/**
 * The HTML around every pre-rendered page: Expo's default, plus the focus ring and a message for a
 * browser without JavaScript, which sees the loading state that the app would replace.
 */
export default function Root({ children }: PropsWithChildren) {
  // Expo hands the root the page's title, styles and scripts; a custom root has to place them.
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: FOCUS_RING }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        <noscript>
          <p style={NOSCRIPT}>Recharge cars needs JavaScript to show the cars.</p>
        </noscript>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
