import { memo, useMemo, useRef } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type ViewStyle,
} from 'react-native';

import { PaginationDots } from '@/components/ui/PaginationDots';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { theme } from '@/theme';
import { breakpointFor } from '@/theme/breakpoints';

import { formatCarName } from '../carNames';
import { carouselLayout } from '../carouselLayout';
import { useActiveStop } from '../hooks/useActiveStop';
import { useRevealFocusedCard, type RevealCard } from '../hooks/useRevealFocusedCard';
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
 * `carouselLayout`: below it, the previous and next buttons on a desktop and pagination dots on
 * smaller screens. A scroll renders it again only when the row comes nearer to another stop, and
 * its cards keep their props, so they do not render again.
 */
export function CarCarousel({ cars, width }: Props) {
  const layout = useMemo(() => carouselLayout(width, cars.length), [width, cars.length]);
  const { activeIndex, offset, onScroll } = useActiveStop(layout.stops);
  const reduceMotion = useReduceMotion();
  const row = useRef<ScrollViewInstance>(null);
  const revealCard = useRevealFocusedCard(row, layout, offset);
  const desktop = breakpointFor(width) === 'lg';
  // A desktop card narrower than the design's, as in the narrowest desktop windows, stacks the model
  // type under the name: on one line, the name would break inside the model type.
  const cardLayout: CarCardLayout =
    desktop && layout.cardWidth >= theme.sizes.cardWidth ? 'inline' : 'stacked';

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
        contentContainerStyle={{
          paddingHorizontal: layout.padding,
          gap: layout.gap,
          // Room below the cards for the focus ring of their links, which the row would clip.
          paddingBottom: theme.sizes.focusRing.width + theme.sizes.focusRing.offset,
        }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {cars.map((car, index) => (
          <CarouselItem
            key={car.id}
            car={car}
            index={index}
            width={layout.cardWidth}
            layout={cardLayout}
            onFocus={revealCard}
          />
        ))}
      </ScrollView>
      {/* Hidden when every card fits, which includes a width that is not known yet. */}
      {layout.scrolls &&
        (desktop ? (
          <CarouselButtons
            activeIndex={activeIndex}
            lastIndex={layout.stops.length - 1}
            onMove={scrollToStop}
            padding={layout.padding}
          />
        ) : (
          <PaginationDots
            label="Choose cars to show"
            // Each stop brings its car into view: at the start of the row, or whole at its end.
            pages={cars.slice(0, layout.stops.length).map(formatCarName)}
            activeIndex={activeIndex}
            onSelect={scrollToStop}
            style={styles.dots}
          />
        ))}
    </View>
  );
}

type ItemProps = {
  car: Car;
  index: number;
  width: number;
  layout: CarCardLayout;
  /** Called when the focus reaches anything in the card, such as its links. */
  onFocus: RevealCard | undefined;
};

/**
 * A card of the row. Its props change only with the window, never with the scroll position.
 *
 * collapsable={false} keeps its view: flattened, it would leave every card's texts and links in one
 * parent, which iOS and Android read in rows across the cards.
 */
const CarouselItem = memo(function CarouselItem({ car, index, width, layout, onFocus }: ItemProps) {
  return (
    <View
      {...semantics.item}
      collapsable={false}
      style={{ width }}
      onFocus={onFocus && ((event) => onFocus(event, index))}
    >
      <CarCard car={car} layout={layout} />
    </View>
  );
});

const styles = StyleSheet.create({
  dots: { marginTop: theme.spacing.md },
});
