import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo, Animated } from 'react-native';

import { theme } from '@/theme';

import { usePulse } from '../usePulse';

/** Replaces Animated.loop with an animation whose start and stop a test can watch. */
function watchLoop() {
  const animation = { start: jest.fn(), stop: jest.fn(), reset: jest.fn() };
  const loop = jest.spyOn(Animated, 'loop').mockReturnValue(animation);
  return { loop, animation };
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('usePulse', () => {
  it('pulses gently, a beat of 800 ms on the native driver', async () => {
    const timing = jest.spyOn(Animated, 'timing');
    const { animation } = watchLoop();

    const { result } = await renderHook(() => usePulse());

    const beat = theme.motion.pulse / 2;
    expect(timing).toHaveBeenCalledWith(result.current, {
      toValue: 0.6,
      duration: beat,
      useNativeDriver: true,
    });
    expect(timing).toHaveBeenCalledWith(result.current, {
      toValue: 1,
      duration: beat,
      useNativeDriver: true,
    });
    expect(animation.start).toHaveBeenCalledTimes(1);
  });

  it('stops and stays still once the system asks for reduced motion', async () => {
    // React Native's Jest setup mocks the query already, so the test changes only its next answer.
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValueOnce(true);
    const { loop, animation } = watchLoop();
    await renderHook(() => usePulse());
    loop.mockClear();

    await act(async () => {});

    expect(animation.stop).toHaveBeenCalled();
    expect(loop).not.toHaveBeenCalled();
  });

  it('stops when it unmounts', async () => {
    const { animation } = watchLoop();
    const { unmount } = await renderHook(() => usePulse());

    await unmount();

    expect(animation.stop).toHaveBeenCalled();
  });
});
