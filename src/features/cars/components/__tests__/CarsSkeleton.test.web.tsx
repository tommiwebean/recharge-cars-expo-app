import { act, render, screen } from '@testing-library/react';
import { Animated } from 'react-native';

import { CarsSkeleton } from '../CarsSkeleton';

beforeEach(() => {
  // jsdom has no media queries; this browser has no preference for reduced motion.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('CarsSkeleton on the web', () => {
  it('shows the opacity of its pulse', () => {
    jest
      .spyOn(Animated, 'loop')
      .mockReturnValue({ start: jest.fn(), stop: jest.fn(), reset: jest.fn() });
    const timing = jest.spyOn(Animated, 'timing');
    render(<CarsSkeleton />);
    const pulse = timing.mock.calls[0]?.[0] as Animated.Value;

    act(() => pulse.setValue(0.6));

    expect(getComputedStyle(screen.getByRole('progressbar')).opacity).toBe('0.6');
  });
});
