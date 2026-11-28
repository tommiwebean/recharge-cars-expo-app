import { fireEvent, render, screen } from '@testing-library/react-native';
import { Profiler } from 'react';

import shippedCars from '../../../../../public/api/cars.json';

import type { Car } from '../../types';
import * as CarCardModule from '../CarCard';
import { CarCarousel } from '../CarCarousel';

// The real card, with its renders counted.
jest.mock('../CarCard', () => {
  const actual = jest.requireActual<typeof CarCardModule>('../CarCard');
  return { ...actual, CarCard: jest.fn(actual.CarCard) };
});

// The shipped file holds valid cars, as the shipped data test checks.
const cars = shippedCars as Car[];

/** Scrolls the row to an offset, as iOS and Android report it. */
function scrollTo(x: number) {
  return fireEvent.scroll(screen.getByTestId('car-row'), {
    nativeEvent: { contentOffset: { x, y: 0 } },
  });
}

/** Renders the carousel inside React's Profiler, which reports every render it commits. */
async function renderProfiled(width: number) {
  const onRender = jest.fn();
  await render(
    <Profiler id="carousel" onRender={onRender}>
      <CarCarousel cars={cars} width={width} />
    </Profiler>,
  );
  onRender.mockClear();
  jest.mocked(CarCardModule.CarCard).mockClear();
  return onRender;
}

describe('CarCarousel', () => {
  it('shows a card for every car', async () => {
    await render(<CarCarousel cars={cars} width={390} />);

    expect(screen.getAllByRole('button', { name: /^Learn about / })).toHaveLength(cars.length);
  });

  it.each([
    ['a phone', 390, [0, 306, 612, 918, 1224, 1530, 1836, 2090]],
    ['a tablet', 768, [0, 306, 612, 918, 1224, 1530, 1712]],
    ['a desktop', 1280, [0, 314, 628, 942, 1256]],
  ])('comes to rest at the stops of the layout on %s', async (_window, width, stops) => {
    await render(<CarCarousel cars={cars} width={width} />);

    expect(screen.getByTestId('car-row')).toHaveProp('snapToOffsets', stops);
  });

  it('slows down fast and stops at the next stop, however hard the swipe', async () => {
    await render(<CarCarousel cars={cars} width={390} />);

    const row = screen.getByTestId('car-row');
    expect(row).toHaveProp('decelerationRate', 'fast');
    expect(row).toHaveProp('disableIntervalMomentum', true);
  });

  it('renders again only when the row comes nearer to another stop', async () => {
    const onRender = await renderProfiled(390);

    await scrollTo(100);
    await scrollTo(150);
    expect(onRender).not.toHaveBeenCalled();

    // Nearer to the second stop, at 306, than to the first.
    await scrollTo(160);
    await scrollTo(200);
    expect(onRender).toHaveBeenCalledTimes(1);
  });

  it('keeps its cards as they are when the row reaches another stop', async () => {
    const onRender = await renderProfiled(390);

    await scrollTo(612);

    expect(onRender).toHaveBeenCalledTimes(1);
    expect(CarCardModule.CarCard).not.toHaveBeenCalled();
  });
});
