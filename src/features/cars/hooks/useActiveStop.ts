import { useCallback, useRef, useState } from 'react';

import { nearestStopIndex } from '../carouselLayout';

/** The part of a scroll event that says where the row is, as every platform reports it. */
type ScrollEvent = { nativeEvent: { contentOffset: { x: number } } };

/**
 * The index of the stop that the row is at, from its scroll events. It changes only when the row
 * comes nearer to another stop, so a scroll renders the carousel again only then. When the stops
 * become fewer, as in a wider window, it stays within them. The offset that the row last reported
 * is kept in a ref, for event handlers that need to know where the row is without rendering.
 */
export function useActiveStop(stops: readonly number[]) {
  const [activeIndex, setActiveIndex] = useState(0);
  // React may still render a component once for a state that it already has, so a scroll sets the
  // state only when the stop changes.
  const lastIndex = useRef(0);
  const offset = useRef(0);
  const onScroll = useCallback(
    (event: ScrollEvent) => {
      offset.current = event.nativeEvent.contentOffset.x;
      const index = nearestStopIndex(stops, offset.current);
      if (index === lastIndex.current) return;
      lastIndex.current = index;
      setActiveIndex(index);
    },
    [stops],
  );

  return { activeIndex: Math.min(activeIndex, stops.length - 1), offset, onScroll };
}
