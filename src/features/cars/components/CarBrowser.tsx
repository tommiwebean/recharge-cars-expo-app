import { useMemo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';

import { StatusMessage } from '@/components/ui/StatusMessage';
import { VisuallyHidden } from '@/components/ui/VisuallyHidden';

import { bodyTypesOf } from '../bodyTypes';
import { filterCars, filterStatus } from '../filterCars';
import type { BodyType, Car } from '../types';
import { BodyTypeFilter } from './BodyTypeFilter';
import { CarCarousel } from './CarCarousel';

type Props = { cars: readonly Car[] };

/**
 * The loaded cars to browse, with a filter by body type above the carousel. A choice starts the
 * carousel again at its first card, and a screen reader hears what it shows without the focus
 * leaving the chip (WCAG 4.1.3). The browser measures the width that the carousel fills and keeps
 * it outside the carousel, so a carousel that mounts again starts at the right size. Until the
 * first measurement, the window's width stands in for it.
 */
export function CarBrowser({ cars }: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number>();
  const [bodyType, setBodyType] = useState<BodyType>();
  // The status speaks only after a choice, not when the cars first appear.
  const [chosen, setChosen] = useState(false);
  const bodyTypes = useMemo(() => bodyTypesOf(cars), [cars]);
  const shown = useMemo(() => filterCars(cars, bodyType), [cars, bodyType]);

  function choose(next: BodyType | undefined) {
    setBodyType(next);
    setChosen(true);
  }

  return (
    <View
      testID="car-browser"
      onLayout={(event) => setMeasuredWidth(event.nativeEvent.layout.width)}
    >
      <BodyTypeFilter bodyTypes={bodyTypes} selected={bodyType} onSelect={choose} />
      {/* The cards show the result; the status is for a screen reader. */}
      <VisuallyHidden>
        <StatusMessage message={chosen ? filterStatus(shown.length, bodyType) : undefined} />
      </VisuallyHidden>
      {/* A new key mounts the carousel again, at its first card. */}
      <CarCarousel key={bodyType ?? 'all'} cars={shown} width={measuredWidth ?? windowWidth} />
    </View>
  );
}
