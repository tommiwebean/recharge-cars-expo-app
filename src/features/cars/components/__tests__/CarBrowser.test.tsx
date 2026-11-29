import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo, Animated, Dimensions } from 'react-native';

import shippedCars from '../../../../../public/api/cars.json';
import { theme } from '@/theme';

import type { Car } from '../../types';
import { CarBrowser } from '../CarBrowser';

// The shipped file holds valid cars, as the shipped data test checks.
const cars = shippedCars as Car[];

/** The browser with its body type in state, where the car list keeps it in the address. */
function Browser() {
  const [bodyType, setBodyType] = useState<string>();
  return <CarBrowser cars={cars} bodyType={bodyType} onChooseBodyType={setBodyType} />;
}

const PHONE_STOPS = [0, 306, 612, 918, 1224, 1530, 1836, 2090];
const DESKTOP_STOPS = [0, 314, 628, 942, 1256];

describe('CarBrowser', () => {
  it('lays the row out for the window until it has measured its own width', async () => {
    const window = Dimensions.get('window');
    Dimensions.set({ window: { ...window, width: 1280 } });
    try {
      await render(<Browser />);

      expect(screen.getByTestId('car-row')).toHaveProp('snapToOffsets', DESKTOP_STOPS);
    } finally {
      Dimensions.set({ window });
    }
  });

  it('lays the row out for the width that it measures', async () => {
    await render(<Browser />);

    await fireEvent(screen.getByTestId('car-browser'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 600 } },
    });

    expect(screen.getByTestId('car-row')).toHaveProp('snapToOffsets', PHONE_STOPS);
  });
});

/** Reports the width that the browser fills, as iOS and Android do after the layout. */
function measureWidth(width: number) {
  return fireEvent(screen.getByTestId('car-browser'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width, height: 600 } },
  });
}

describe('the body type filter', () => {
  // React Native's Jest setup mocks the announcement already, so its calls are cleared per test.
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions');

  beforeEach(() => {
    announce.mockClear();
  });

  it('offers All and the body types of the cars, in their order, with All chosen', async () => {
    await render(<Browser />);

    const chips = screen.getAllByRole('radio');
    expect(chips).toHaveLength(4);
    expect(chips[0]).toHaveAccessibleName('All');
    expect(chips[1]).toHaveAccessibleName('SUV');
    expect(chips[2]).toHaveAccessibleName('Estate');
    expect(chips[3]).toHaveAccessibleName('Sedan');
    expect(chips[0]).toBeChecked();
  });

  it('shows the cars of a chosen body type and says so, after the choice only', async () => {
    await render(<Browser />);
    expect(announce).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('radio', { name: 'Sedan' }));

    expect(screen.getByRole('radio', { name: 'Sedan' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'All' })).not.toBeChecked();
    expect(screen.getAllByRole('button', { name: /^Learn about / })).toHaveLength(2);
    expect(announce).toHaveBeenCalledWith('Showing 2 Sedan cars', { queue: true });
  });

  it('starts the carousel again at its first card', async () => {
    await render(<Browser />);
    await measureWidth(390);
    await fireEvent.scroll(screen.getByTestId('car-row'), {
      nativeEvent: { contentOffset: { x: 612, y: 0 } },
    });
    expect(
      screen.getByRole('button', { name: 'XC40 Recharge plug-in hybrid, 3 of 8' }),
    ).toBeSelected();

    await fireEvent.press(screen.getByRole('radio', { name: 'SUV' }));

    expect(
      screen.getByRole('button', { name: 'XC90 Recharge plug-in hybrid, 1 of 4' }),
    ).toBeSelected();
  });

  it('keeps the width that it has measured when a choice starts the carousel again', async () => {
    await render(<Browser />);
    await measureWidth(1280);

    await fireEvent.press(screen.getByRole('radio', { name: 'Sedan' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'All' }));

    expect(screen.getByTestId('car-row')).toHaveProp('snapToOffsets', DESKTOP_STOPS);
  });
});

describe('a new result of the filter', () => {
  /** Replaces Animated.timing with an animation whose start a test can watch. */
  function watchTiming() {
    const animation = { start: jest.fn(), stop: jest.fn(), reset: jest.fn() };
    return jest.spyOn(Animated, 'timing').mockReturnValue(animation);
  }

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fades in', async () => {
    const timing = watchTiming();
    await render(<Browser />);

    await fireEvent.press(screen.getByRole('radio', { name: 'Sedan' }));

    expect(timing).toHaveBeenCalledWith(expect.anything(), {
      toValue: 1,
      duration: theme.motion.fadeIn,
      useNativeDriver: true,
    });
  });

  it('is not a new result when the chosen chip is pressed again, so nothing fades', async () => {
    const timing = watchTiming();
    await render(<Browser />);

    await fireEvent.press(screen.getByRole('radio', { name: 'All' }));

    expect(timing).not.toHaveBeenCalled();
  });
});
