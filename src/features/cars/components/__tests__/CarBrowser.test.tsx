import { fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions } from 'react-native';

import shippedCars from '../../../../../public/api/cars.json';

import type { Car } from '../../types';
import { CarBrowser } from '../CarBrowser';

// The shipped file holds valid cars, as the shipped data test checks.
const cars = shippedCars as Car[];
const PHONE_STOPS = [0, 306, 612, 918, 1224, 1530, 1836, 2090];
const DESKTOP_STOPS = [0, 314, 628, 942, 1256];

describe('CarBrowser', () => {
  it('lays the row out for the window until it has measured its own width', async () => {
    const window = Dimensions.get('window');
    Dimensions.set({ window: { ...window, width: 1280 } });
    try {
      await render(<CarBrowser cars={cars} />);

      expect(screen.getByTestId('car-row')).toHaveProp('snapToOffsets', DESKTOP_STOPS);
    } finally {
      Dimensions.set({ window });
    }
  });

  it('lays the row out for the width that it measures', async () => {
    await render(<CarBrowser cars={cars} />);

    await fireEvent(screen.getByTestId('car-browser'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 600 } },
    });

    expect(screen.getByTestId('car-row')).toHaveProp('snapToOffsets', PHONE_STOPS);
  });
});
