import { memo, useMemo, useRef } from 'react';
import { Platform, ScrollView, View, type ScrollViewInstance, type ViewStyle } from 'react-native';

import { useReduceMotion } from '@/hooks/useReduceMotion';
import { breakpointFor } from '@/theme/breakpoints';

import { carouselLayout } from '../carouselLayout';
import { useActiveStop } from '../hooks/useActiveStop';
import type { Car } from '../types';
import { CarCard, type CarCardLayout } from './CarCard';
import { CarouselButtons } from './CarouselButtons';

// Region and list semantics are for the web. iOS has no such roles, and on Android a list role
// would take the place of the row's own semantics as a horizontal scroll view.
const semantics = Platform.select({
  web: {
    region: { role: 'region', 'aria-label': 'Cars' },
    row: { role: 'list' },
    item: { role: 'listitem' },
  },
  default: { region: {}, row: {}, item: {} },
} as const);

type Props = {
  cars: readonly Car[];
  /** The width that the carousel fills, as `CarBrowser` measures it. */
  width: number;
};

/**
 * The cars in a row that comes to rest at a card on every platform, with its geometry from
 * `carouselLayout`, and on a desktop the previous and next buttons. A scroll renders it again only
 * when the row comes nearer to another stop, and its cards keep their props, so they do not render
 * again.
 */
export function CarCarousel({ cars, width }: Props) {
  const layout = useMemo(() => carouselLayout(width, cars.length), [width, cars.length]);
  const { activeIndex, onScroll } = useActiveStop(layout.stops);
  const reduceMotion = useReduceMotion();
  const row = useRef<ScrollViewInstance>(null);
  const desktop = breakpointFor(width) === 'lg';
  const cardLayout: CarCardLayout = desktop ? 'inline' : 'stacked';

  function scrollToStop(index: number) {
    row.current?.scrollTo({ x: layout.stops[index], animated: !reduceMotion });
  }

  return (
    <View {...semantics.region}>
      <ScrollView
        ref={row}
        {...semantics.row}
        testID="car-row"
        horizontal
        // iOS and Android come to rest at the layout's stops; there, snapToOffsets takes the place
        // of pagingEnabled. React Native Web ignores snapToOffsets and turns pagingEnabled into CSS
        // scroll snapping, which brings each card's start to the row's edge. A scroll padding as
        // wide as the row's padding brings the card to its stop instead; React Native's style types
        // have no scroll padding, and React Native Web passes it on to CSS.
        snapToOffsets={layout.stops}
        decelerationRate="fast"
        disableIntervalMomentum
        pagingEnabled
        style={Platform.select({ web: { scrollPaddingInlineStart: layout.padding } as ViewStyle })}
        contentContainerStyle={{ paddingHorizontal: layout.padding, gap: layout.gap }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {cars.map((car) => (
          <CarouselItem key={car.id} car={car} width={layout.cardWidth} layout={cardLayout} />
        ))}
      </ScrollView>
      {/* Hidden when every card fits, which includes a width that is not known yet. */}
      {desktop && layout.scrolls && (
        <CarouselButtons
          activeIndex={activeIndex}
          lastIndex={layout.stops.length - 1}
          onMove={scrollToStop}
          padding={layout.padding}
        />
      )}
    </View>
  );
}

type ItemProps = { car: Car; width: number; layout: CarCardLayout };

/** A card of the row. Its props change only with the window, never with the scroll position. */
const CarouselItem = memo(function CarouselItem({ car, width, layout }: ItemProps) {
  return (
    <View {...semantics.item} style={{ width }}>
      <CarCard car={car} layout={layout} />
    </View>
  );
});
