import type { RefObject } from 'react';
import type { FocusEvent, ScrollViewInstance } from 'react-native';

import type { CarouselLayout } from '../carouselLayout';

/** Brings a card into view for a focus that has reached it, with the card's index in the row. */
export type RevealCard = (event: FocusEvent, cardIndex: number) => void;

export type UseRevealFocusedCard = (
  row: RefObject<ScrollViewInstance | null>,
  layout: CarouselLayout,
  /** The row's offset, as its scroll events last reported it. */
  offset: RefObject<number>,
) => RevealCard | undefined;

/**
 * Nothing on iOS and Android: a screen reader brings what it focuses into view itself, and a touch
 * never moves the focus. The web version brings a card that the keyboard focuses fully into view.
 */
export const useRevealFocusedCard: UseRevealFocusedCard = () => undefined;
