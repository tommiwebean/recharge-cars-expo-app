import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';

import type { Car } from '../types';
import { CarCarousel } from './CarCarousel';

type Props = { cars: readonly Car[] };

/**
 * The loaded cars to browse. It measures the width that the carousel fills and keeps it outside
 * the carousel, so a carousel that mounts again starts at the right size. Until the first
 * measurement, the window's width stands in for it.
 */
export function CarBrowser({ cars }: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number>();

  return (
    <View
      testID="car-browser"
      onLayout={(event) => setMeasuredWidth(event.nativeEvent.layout.width)}
    >
      <CarCarousel cars={cars} width={measuredWidth ?? windowWidth} />
    </View>
  );
}
