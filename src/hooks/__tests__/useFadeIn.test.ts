import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo, Animated } from 'react-native';

import { theme } from '@/theme';

import { useFadeIn } from '../useFadeIn';

/** Replaces Animated.timing with an animation whose start and stop a test can watch. */
function watchTiming() {
  const animation = { start: jest.fn(), stop: jest.fn(), reset: jest.fn() };
  const timing = jest.spyOn(Animated, 'timing').mockReturnValue(animation);
  return { timing, animation };
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useFadeIn', () => {
  it('shows its content at once until a fade is asked for', async () => {
    const { timing } = watchTiming();

    await renderHook(() => useFadeIn());

    expect(timing).not.toHaveBeenCalled();
  });

  it('fades the content in from transparent, in 200 ms on the native driver', async () => {
    const { timing, animation } = watchTiming();
    const { result } = await renderHook(() => useFadeIn());
    // Let the system answer that it does not reduce motion.
    await act(async () => {});

    await act(() => result.current.fadeIn());

    expect(timing).toHaveBeenCalledWith(result.current.opacity, {
      toValue: 1,
      duration: theme.motion.fadeIn,
      useNativeDriver: true,
    });
    expect(animation.start).toHaveBeenCalledTimes(1);
  });

  it('does not animate when the system reduces motion', async () => {
    // React Native's Jest setup mocks the query already, so the test changes only its next answer.
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValueOnce(true);
    const { timing } = watchTiming();
    const { result } = await renderHook(() => useFadeIn());
    await act(async () => {});

    await act(() => result.current.fadeIn());

    expect(timing).not.toHaveBeenCalled();
  });

  it('stops a fade when it unmounts', async () => {
    const { animation } = watchTiming();
    const { result, unmount } = await renderHook(() => useFadeIn());
    await act(async () => {});
    await act(() => result.current.fadeIn());

    await unmount();

    expect(animation.stop).toHaveBeenCalled();
  });
});
