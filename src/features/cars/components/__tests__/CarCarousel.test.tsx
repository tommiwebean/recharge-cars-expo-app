import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Profiler } from 'react';
import { AccessibilityInfo, ScrollView } from 'react-native';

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
function scrollRowTo(x: number) {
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

  it('keeps every card in a view of its own, so a screen reader reads one card before the next', async () => {
    await render(<CarCarousel cars={cars} width={390} />);

    const [content] = screen.getByTestId('car-row').children;
    const cards = typeof content === 'string' ? [] : content?.children;
    expect(cards).toHaveLength(cars.length);
    // React Native's renderer flattens a view without collapsable={false}. The cards' texts and
    // links would then share one parent, which iOS and Android read in rows across the cards.
    for (const card of cards ?? []) expect(card).toHaveProp('collapsable', false);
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

    await scrollRowTo(100);
    await scrollRowTo(150);
    expect(onRender).not.toHaveBeenCalled();

    // Nearer to the second stop, at 306, than to the first.
    await scrollRowTo(160);
    await scrollRowTo(200);
    expect(onRender).toHaveBeenCalledTimes(1);
  });

  it('keeps its cards as they are when the row reaches another stop', async () => {
    const onRender = await renderProfiled(390);

    await scrollRowTo(612);

    expect(onRender).toHaveBeenCalledTimes(1);
    expect(CarCardModule.CarCard).not.toHaveBeenCalled();
  });
});

describe('the previous and next buttons', () => {
  const previous = () => screen.getByRole('button', { name: 'Previous cars' });
  const next = () => screen.getByRole('button', { name: 'Next cars' });
  const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo');

  beforeEach(() => {
    scrollTo.mockClear();
  });

  it('appear on a desktop, where Previous cars is disabled at the start', async () => {
    await render(<CarCarousel cars={cars} width={1280} />);

    expect(previous()).toBeDisabled();
    expect(next()).toBeEnabled();
  });

  it('disable Next cars at the end of the row', async () => {
    await render(<CarCarousel cars={cars} width={1280} />);

    await scrollRowTo(1256);

    expect(previous()).toBeEnabled();
    expect(next()).toBeDisabled();
  });

  it.each([
    ['a phone', 390, cars],
    ['a desktop where every card fits', 1280, cars.slice(0, 4)],
    ['a window not yet measured', 0, cars],
  ])('do not appear on %s', async (_case, width, shown) => {
    await render(<CarCarousel cars={shown} width={width} />);

    expect(screen.queryByRole('button', { name: 'Previous cars' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Next cars' })).toBeNull();
  });

  it('move the row by one stop', async () => {
    await render(<CarCarousel cars={cars} width={1280} />);

    await fireEvent.press(next());
    expect(scrollTo).toHaveBeenLastCalledWith({ x: 314, animated: true });

    // The row at the third stop.
    await scrollRowTo(628);
    await fireEvent.press(previous());
    expect(scrollTo).toHaveBeenLastCalledWith({ x: 314, animated: true });
  });

  it('leave a screen reader on Next cars when it reaches the end', async () => {
    const sendAccessibilityEvent = jest
      .spyOn(AccessibilityInfo, 'sendAccessibilityEvent')
      .mockImplementation(() => {});
    await render(<CarCarousel cars={cars} width={1280} />);
    // The row at the last stop but one.
    await scrollRowTo(942);

    await fireEvent.press(next());

    expect(scrollTo).toHaveBeenLastCalledWith({ x: 1256, animated: true });
    expect(sendAccessibilityEvent).not.toHaveBeenCalled();
  });

  it('move the row without animation when the system reduces motion', async () => {
    // React Native's Jest setup mocks the query already, so the test changes only its next answer:
    // a lasting one would reach the tests after it.
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValueOnce(true);
    await render(<CarCarousel cars={cars} width={1280} />);
    // Let the system's answer arrive.
    await act(async () => {});

    await fireEvent.press(next());

    expect(scrollTo).toHaveBeenLastCalledWith({ x: 314, animated: false });
  });
});

describe('the pagination dots', () => {
  const dot = (name: string) => screen.getByRole('button', { name });
  const DOT_NAME = /, \d+ of \d+$/;
  const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo');

  beforeEach(() => {
    scrollTo.mockClear();
  });

  it.each([
    ['a phone', 390, 8, 'S60 Recharge plug-in hybrid, 8 of 8'],
    // The last stop shows the S90 and the S60 whole.
    ['a tablet', 768, 7, 'S90 Recharge plug-in hybrid, 7 of 7'],
    [
      'a window narrower than a card and its padding',
      320,
      8,
      'S60 Recharge plug-in hybrid, 8 of 8',
    ],
  ])(
    'appear on %s, one for each stop, named after its car',
    async (_window, width, count, last) => {
      await render(<CarCarousel cars={cars} width={width} />);

      expect(screen.getAllByRole('button', { name: DOT_NAME })).toHaveLength(count);
      expect(dot(`XC90 Recharge plug-in hybrid, 1 of ${count}`)).toBeSelected();
      expect(dot(last)).not.toBeSelected();
    },
  );

  it('follow the row as it scrolls', async () => {
    await render(<CarCarousel cars={cars} width={390} />);

    await scrollRowTo(612);

    expect(dot('XC40 Recharge plug-in hybrid, 3 of 8')).toBeSelected();
    expect(dot('XC90 Recharge plug-in hybrid, 1 of 8')).not.toBeSelected();
  });

  it('move the row to the stop of a pressed dot', async () => {
    await render(<CarCarousel cars={cars} width={390} />);

    await fireEvent.press(dot('XC40 Recharge pure electric, 4 of 8'));

    expect(scrollTo).toHaveBeenLastCalledWith({ x: 918, animated: true });
  });

  it.each([
    ['a desktop', 1280, cars],
    ['a phone where every card fits', 390, cars.slice(0, 1)],
    ['a window not yet measured', 0, cars],
  ])('do not appear on %s', async (_case, width, shown) => {
    await render(<CarCarousel cars={shown} width={width} />);

    expect(screen.queryAllByRole('button', { name: DOT_NAME })).toHaveLength(0);
  });
});
