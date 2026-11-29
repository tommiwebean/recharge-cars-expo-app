import { useCallback } from 'react';

import { stopShowingCard } from '../carouselLayout';
import type { RevealCard, UseRevealFocusedCard } from './useRevealFocusedCard';

/**
 * Brings a card fully into view when the keyboard moves the focus into it (WCAG 2.4.11): a browser
 * brings only the focused link into view, which can leave the card cut at the window's edge. The
 * row jumps to the nearest stop that shows the whole card, as a browser's own scroll to the focus
 * does. A mouse press leaves the row where it is, so the link stays under the pointer: browsers
 * match `:focus-visible` for the keyboard's focus, not for a mouse press's.
 */
export const useRevealFocusedCard: UseRevealFocusedCard = (row, layout, offset) =>
  useCallback<RevealCard>(
    (event, cardIndex) => {
      const target: unknown = event.target;
      if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
      row.current?.scrollTo({
        x: stopShowingCard(layout, cardIndex, offset.current),
        animated: false,
      });
    },
    [row, layout, offset],
  );
