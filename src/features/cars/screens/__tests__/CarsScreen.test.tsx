import { fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';
import { AccessibilityInfo, Dimensions } from 'react-native';

import shippedCars from '../../../../../public/api/cars.json';
import { announce } from '@/components/ui/announce';

import { fetchCars } from '../../api/fetchCars';
import { CarsLoadError } from '../../api/loadError';
import type { Car } from '../../types';

jest.mock('../../api/fetchCars');
jest.mock('@/lib/logError');
jest.mock('@/components/ui/announce');

const mockedFetchCars = jest.mocked(fetchCars);
// The shipped file holds valid cars, as the shipped data test checks.
const cars = shippedCars as Car[];
const CHECK_CONNECTION = 'Check your connection and try again.';
const TRY_LATER = 'The car data is not available right now. Try again later.';
const notFound = () => new CarsLoadError('http', 'HTTP 404', { status: 404 });
// Text queries collapse white space by default; this keeps the line break.
const EXACT = { normalizer: (text: string) => text };

/** Renders the list in a window of the given width, then restores the window. */
async function openListAtWidth(width: number) {
  const window = Dimensions.get('window');
  Dimensions.set({ window: { ...window, width } });
  try {
    await openList();
    await screen.findByRole('heading', { name: 'XC90 Recharge plug-in hybrid' });
  } finally {
    Dimensions.set({ window });
  }
}

function openList() {
  return renderRouter('./src/app', { initialUrl: '/' });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedFetchCars.mockResolvedValue(cars);
});

describe('the car list', () => {
  it('has the heading "Recharge cars" for assistive technology while it loads', async () => {
    mockedFetchCars.mockReturnValue(new Promise<Car[]>(() => {}));
    await openList();

    expect(screen.getByRole('heading', { name: 'Recharge cars' })).toBeOnTheScreen();
  });

  it('shows one named progress indicator while the cars load', async () => {
    mockedFetchCars.mockReturnValue(new Promise<Car[]>(() => {}));
    await openList();

    expect(screen.getAllByRole('progressbar')).toHaveLength(1);
    expect(screen.getByRole('progressbar', { name: 'Loading the cars' })).toBeOnTheScreen();
  });

  it('shows a card for every car', async () => {
    await openList();

    expect(
      await screen.findByRole('heading', { name: 'XC90 Recharge plug-in hybrid' }),
    ).toBeOnTheScreen();
    expect(screen.getAllByRole('button', { name: /^Learn about / })).toHaveLength(cars.length);
  });

  it.each([
    ['a phone', 390, 'XC90 Recharge\nplug-in hybrid'],
    ['a desktop', 1280, 'XC90 Recharge plug-in hybrid'],
    // Its cards are narrower than the design's, so a name on one line would break inside the
    // model type.
    ['the narrowest desktop', 1024, 'XC90 Recharge\nplug-in hybrid'],
  ])('sets the car names for the window of %s', async (_window, width, name) => {
    await openListAtWidth(width);

    expect(screen.getByText(name, EXACT)).toBeOnTheScreen();
  });

  it('says so when there are no cars, and announces it to screen readers', async () => {
    mockedFetchCars.mockResolvedValue([]);
    await openList();

    expect(await screen.findByText('There are no cars to show.')).toBeOnTheScreen();
    expect(announce).toHaveBeenCalledWith('There are no cars to show.');
  });

  it.each([
    ['a timeout', new CarsLoadError('timeout', 'Too slow'), CHECK_CONNECTION],
    ['an HTTP error', notFound(), TRY_LATER],
    ['invalid data', new CarsLoadError('invalid-data', 'Not a list'), TRY_LATER],
    ['an unexpected error', new TypeError('undefined is not a function'), TRY_LATER],
  ])('explains %s and what to do next', async (_name, error, hint) => {
    mockedFetchCars.mockRejectedValue(error);
    await openList();

    expect(await screen.findByText('The cars could not be loaded')).toBeOnTheScreen();
    expect(screen.getByText(hint)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });

  it('moves the focus to the heading when Try again brings the cars', async () => {
    const sendAccessibilityEvent = jest
      .spyOn(AccessibilityInfo, 'sendAccessibilityEvent')
      .mockImplementation(() => {});
    mockedFetchCars.mockRejectedValueOnce(notFound());
    await openList();

    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { name: 'XC90 Recharge plug-in hybrid' }),
    ).toBeOnTheScreen();
    expect(sendAccessibilityEvent).toHaveBeenCalledWith(expect.anything(), 'focus');
  });

  it('keeps the error and Try again when the retry fails again', async () => {
    mockedFetchCars.mockRejectedValue(notFound());
    await openList();

    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeOnTheScreen();
    expect(screen.getByText(TRY_LATER)).toBeOnTheScreen();
    expect(mockedFetchCars).toHaveBeenCalledTimes(2);
  });
});

describe('the body type in the address', () => {
  /** Opens the list at an address and waits for its cars. */
  async function openAt(url: string) {
    const router = await renderRouter('./src/app', { initialUrl: url });
    await screen.findByRole('radio', { name: 'All' });
    return router;
  }

  it('opens the list filtered to sedans from /?bodyType=sedan', async () => {
    await openAt('/?bodyType=sedan');

    expect(screen.getByRole('radio', { name: 'Sedan' })).toBeChecked();
    expect(screen.getAllByRole('button', { name: /^Learn about / })).toHaveLength(2);
  });

  it.each([
    ['an unknown body type', '/?bodyType=truck', { bodyType: 'truck' }],
    ['a repeated parameter', '/?bodyType=sedan&bodyType=suv', { bodyType: ['sedan', 'suv'] }],
  ])('shows every car for %s, and leaves the address as it is', async (_case, url, params) => {
    const router = await openAt(url);

    expect(screen.getByRole('radio', { name: 'All' })).toBeChecked();
    expect(screen.getAllByRole('button', { name: /^Learn about / })).toHaveLength(cars.length);
    expect(router.getSearchParams()).toEqual(params);
  });

  it('shows every car for a body type that no car has', async () => {
    mockedFetchCars.mockResolvedValue(cars.filter((car) => car.bodyType !== 'sedan'));
    await openAt('/?bodyType=sedan');

    expect(screen.getByRole('radio', { name: 'All' })).toBeChecked();
    expect(screen.queryByRole('radio', { name: 'Sedan' })).toBeNull();
    expect(screen.getAllByRole('button', { name: /^Learn about / })).toHaveLength(6);
  });

  it('puts a chosen body type in the address, and All takes it out, without a history entry', async () => {
    const router = await openAt('/');

    await fireEvent.press(screen.getByRole('radio', { name: 'SUV' }));
    expect(router.getSearchParams()).toEqual({ bodyType: 'suv' });
    expect(testRouter.canGoBack()).toBe(false);

    await fireEvent.press(screen.getByRole('radio', { name: 'All' }));
    // The parameter that the screen reads is gone. On iOS and Android, Expo Router's route info
    // still writes it as "bodyType=undefined"; the browser checks test the web's address.
    expect(router.getSearchParams().bodyType).toBeUndefined();
    expect(testRouter.canGoBack()).toBe(false);
  });
});
