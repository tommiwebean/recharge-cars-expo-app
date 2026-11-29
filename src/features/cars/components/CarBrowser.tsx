import { useMemo, useState } from 'react';
import { Animated, useWindowDimensions, View } from 'react-native';

import { StatusMessage } from '@/components/ui/StatusMessage';
import { VisuallyHidden } from '@/components/ui/VisuallyHidden';
import { useFadeIn } from '@/hooks/useFadeIn';

import { bodyTypesOf } from '../bodyTypes';
import { bodyTypeFromParam, filterCars, filterStatus } from '../filterCars';
import type { BodyType, Car } from '../types';
import { BodyTypeFilter } from './BodyTypeFilter';
import { CarCarousel } from './CarCarousel';

type Props = {
  cars: readonly Car[];
  /** The `bodyType` search parameter: an array when the address gives it more than once. */
  bodyType: string | string[] | undefined;
  /** Puts a chosen body type in the address, or takes it out for every car. */
  onChooseBodyType: (bodyType: BodyType | undefined) => void;
};

/**
 * The loaded cars to browse, with a filter by body type above the carousel. The address keeps the
 * choice, which counts only when it names a body type of the cars. A choice starts the carousel
 * again at its first card, and a screen reader hears what it shows without the focus leaving the
 * chip (WCAG 4.1.3); a link with a choice shows it without a word. The browser measures the width that the carousel fills and keeps
 * it outside the carousel, so a carousel that mounts again starts at the right size. Until the
 * first measurement, the window's width stands in for it.
 */
export function CarBrowser({ cars, bodyType: param, onChooseBodyType }: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number>();
  // The status speaks only after a choice, not when the cars first appear.
  const [chosen, setChosen] = useState(false);
  const bodyTypes = useMemo(() => bodyTypesOf(cars), [cars]);
  const bodyType = bodyTypeFromParam(param, bodyTypes);
  const shown = useMemo(() => filterCars(cars, bodyType), [cars, bodyType]);
  const { opacity, fadeIn } = useFadeIn();

  function choose(next: BodyType | undefined) {
    // Pressing the chosen chip again changes nothing, so nothing fades.
    if (next !== bodyType) fadeIn();
    onChooseBodyType(next);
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
      {/* A new result fades in, and a new key mounts the carousel again, at its first card. */}
      <Animated.View style={{ opacity }}>
        <CarCarousel key={bodyType ?? 'all'} cars={shown} width={measuredWidth ?? windowWidth} />
      </Animated.View>
    </View>
  );
}
