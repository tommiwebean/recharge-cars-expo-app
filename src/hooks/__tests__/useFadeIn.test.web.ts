import { act, renderHook } from '@testing-library/react';
import { Animated } from 'react-native';

import { useFadeIn } from '../useFadeIn';
import { usePulse } from '../usePulse';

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

const animation = () => ({ start: jest.fn(), stop: jest.fn(), reset: jest.fn() });

// React Native Web has no native driver and warns when an animation asks for one.
describe('motion on the web', () => {
  it('fades in without the native driver', () => {
    const timing = jest.spyOn(Animated, 'timing').mockReturnValue(animation());
    const { result } = renderHook(() => useFadeIn());

    act(() => result.current.fadeIn());

    expect(timing).toHaveBeenCalledWith(
      result.current.opacity,
      expect.objectContaining({ useNativeDriver: false }),
    );
  });

  it('pulses without the native driver', () => {
    jest.spyOn(Animated, 'loop').mockReturnValue(animation());
    const timing = jest.spyOn(Animated, 'timing');

    const { result } = renderHook(() => usePulse());

    expect(timing).toHaveBeenCalledWith(
      result.current,
      expect.objectContaining({ useNativeDriver: false }),
    );
  });

  it('stays still when the browser asks for reduced motion', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
    });
    const loop = jest.spyOn(Animated, 'loop').mockReturnValue(animation());
    const timing = jest.spyOn(Animated, 'timing').mockReturnValue(animation());

    const { result } = renderHook(() => useFadeIn());
    renderHook(() => usePulse());
    act(() => result.current.fadeIn());

    expect(loop).not.toHaveBeenCalled();
    expect(timing).not.toHaveBeenCalled();
  });
});
