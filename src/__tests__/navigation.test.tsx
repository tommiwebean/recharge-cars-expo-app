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

  it('opens a deep-linked car page on top of the list, and returns to it', async () => {
    const app = await renderRouter('./src/app', { initialUrl: '/learn/xc90-recharge' });
    expect(stackOf(app)).toEqual(['index', 'learn/[id]']);

    await fireEvent.press(await screen.findByRole('button', { name: 'Back to all cars' }));

    expect(screen).toHavePathname('/');
    expect(stackOf(app)).toEqual(['index']);
    expect(testRouter.canGoBack()).toBe(false);
  });
});
