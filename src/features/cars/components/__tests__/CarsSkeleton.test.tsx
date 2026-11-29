import { render, screen } from '@testing-library/react-native';
import { Animated } from 'react-native';

import { CarsSkeleton } from '../CarsSkeleton';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('CarsSkeleton', () => {
  it('pulses gently while the cars load', async () => {
    const animation = { start: jest.fn(), stop: jest.fn(), reset: jest.fn() };
    const loop = jest.spyOn(Animated, 'loop').mockReturnValue(animation);

    await render(<CarsSkeleton />);

    expect(screen.getByRole('progressbar', { name: 'Loading the cars' })).toBeOnTheScreen();
    expect(loop).toHaveBeenCalledTimes(1);
    expect(animation.start).toHaveBeenCalledTimes(1);
  });
});
