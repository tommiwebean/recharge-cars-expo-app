import { breakpointFor } from '@/theme/breakpoints';
import { theme } from '@/theme';

/** A desktop window shows this many cards across, as in the design. */
const CARDS_ACROSS_ON_DESKTOP = 4;

/** The space before the first card and after the last, which the filter above the row lines up with. */
export const ROW_PADDING = theme.spacing.lg;

/** The geometry of the car row in a window of a given width. */
export type CarouselLayout = {
  /** The width of the window that the row fills. */
  viewportWidth: number;
  cardWidth: number;
  /** The space between two cards. */
  gap: number;
  /** The space before the first card and after the last. */
  padding: number;
  /**
   * The scroll offsets where the row comes to rest, in order: one per card, which brings the card
   * to the start of the window, clamped to the end of the row so that the last card can always be
   * reached. Cards past the end share its stop, so every stop has a card for its pagination dot to
   * name. In a window narrower than a card and its padding, the end lies past the last stop; iOS
   * and Android come to rest there too (ScrollView's `snapToEnd`). A row that does not scroll has
   * the one stop 0.
   */
  stops: readonly number[];
  /** Whether the row is wider than the window; false until the window has been measured. */
  scrolls: boolean;
};

/**
 * The car row for a window: four cards across on a desktop, in whole points so that they always
 * fit, and elsewhere the design's 290-point card, narrow enough for the next card to peek in on
 * most phones.
 */
export function carouselLayout(viewportWidth: number, cardCount: number): CarouselLayout {
  const padding = ROW_PADDING;
  const desktop = breakpointFor(viewportWidth) === 'lg';
  const gap = desktop ? theme.spacing.lg : theme.spacing.md;
  const cardWidth = desktop
    ? Math.floor(
        (viewportWidth - 2 * padding - (CARDS_ACROSS_ON_DESKTOP - 1) * gap) /
          CARDS_ACROSS_ON_DESKTOP,
      )
    : theme.sizes.cardWidth;

  const rowWidth = 2 * padding + cardCount * cardWidth + Math.max(0, cardCount - 1) * gap;
  const scrolls = viewportWidth > 0 && rowWidth > viewportWidth;
  const end = rowWidth - viewportWidth;
  const starts = Array.from({ length: cardCount }, (_, index) => index * (cardWidth + gap));
  const stops = scrolls ? [...new Set(starts.map((start) => Math.min(start, end)))] : [0];

  return { viewportWidth, cardWidth, gap, padding, stops, scrolls };
}

/** The index of the stop nearest to a scroll offset, such as the one the row has come to rest at. */
export function nearestStopIndex(stops: readonly number[], offset: number): number {
  const distances = stops.map((stop) => Math.abs(stop - offset));
  return distances.indexOf(Math.min(...distances));
}

/**
 * The stop that shows all of a card and lies nearest to the current offset, so that the row moves
 * as little as it can, such as when the keyboard focus reaches a card at the edge. When no stop
 * shows all of the card, as in a window narrower than the card and its padding, it is the stop
 * where the card starts.
 */
export function stopShowingCard(layout: CarouselLayout, cardIndex: number, offset: number): number {
  const { viewportWidth, cardWidth, gap, padding, stops } = layout;
  const start = padding + cardIndex * (cardWidth + gap);
  const showing = stops.filter(
    (stop) => stop <= start && start + cardWidth <= stop + viewportWidth,
  );
  const aligned = Math.min(cardIndex * (cardWidth + gap), Math.max(...stops));

  return (showing.length > 0 ? showing : [aligned]).reduce((nearest, stop) =>
    Math.abs(stop - offset) < Math.abs(nearest - offset) ? stop : nearest,
  );
}
