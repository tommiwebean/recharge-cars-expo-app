import {
  fireEvent,
  renderRouter,
  screen,
  testRouter,
  type RenderRouterResult,
} from 'expo-router/testing-library';

import { fetchCars } from '@/features/cars/api/fetchCars';
import type { Car } from '@/features/cars/types';

import shippedCars from '../../public/api/cars.json';

jest.mock('@/features/cars/api/fetchCars');

/** The route names on the app's stack, from the bottom up. */
function stackOf({ getRouterState }: RenderRouterResult): string[] {
  return getRouterState()?.routes[0]?.state?.routes.map(({ name }) => name) ?? [];
}

beforeEach(() => {
  // The shipped file holds valid cars, as the shipped data test checks.
  jest.mocked(fetchCars).mockResolvedValue(shippedCars as Car[]);
});

describe('returning to the car list on iOS and Android', () => {
  it('pops back to the list instead of stacking a second one', async () => {
    const app = await renderRouter('./src/app', { initialUrl: '/' });
    await testRouter.push('/learn/xc90-recharge');

    await fireEvent.press(await screen.findByRole('button', { name: 'Back to all cars' }));

    expect(screen).toHavePathname('/');
    expect(stackOf(app)).toEqual(['index']);
    expect(testRouter.canGoBack()).toBe(false);
  });

  it('returns with the back gesture to the list as it was, with its filter', async () => {
    const app = await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByRole('radio', { name: 'Sedan' }));
    await testRouter.push('/learn/s90-recharge');

    await testRouter.back();

    expect(stackOf(app)).toEqual(['index']);
    expect(await screen.findByRole('radio', { name: 'Sedan' })).toBeChecked();
    expect(screen.getAllByRole('button', { name: /^Learn about / })).toHaveLength(2);
  });

  it('starts the list unfiltered with "Back to all cars", as the web does', async () => {
    const app = await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByRole('radio', { name: 'Sedan' }));
    await testRouter.push('/learn/s90-recharge');

    await fireEvent.press(await screen.findByRole('button', { name: 'Back to all cars' }));

    expect(stackOf(app)).toEqual(['index']);
    expect(await screen.findByRole('radio', { name: 'All' })).toBeChecked();
    expect(screen.getAllByRole('button', { name: /^Learn about / })).toHaveLength(8);
  });

  it('opens a deep-linked car page on top of the list, and returns to it', async () => {
    const app = await renderRouter('./src/app', { initialUrl: '/learn/xc90-recharge' });
    expect(stackOf(app)).toEqual(['index', 'learn/[id]']);

    await fireEvent.press(await screen.findByRole('button', { name: 'Back to all cars' }));

    expect(screen).toHavePathname('/');
    expect(stackOf(app)).toEqual(['index']);
    expect(testRouter.canGoBack()).toBe(false);
  });
});
