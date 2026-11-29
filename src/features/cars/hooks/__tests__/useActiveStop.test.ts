import { act, renderHook } from '@testing-library/react-native';

import { carouselLayout } from '../../carouselLayout';
import { useActiveStop } from '../useActiveStop';

// The eight cars' stops on a phone and on a tablet, where the row ends at the seventh.
const PHONE_STOPS = carouselLayout(390, 8).stops;
const TABLET_STOPS = carouselLayout(768, 8).stops;

/** A scroll event as iOS, Android and React Native Web report it. */
function scrolledTo(x: number) {
  return { nativeEvent: { contentOffset: { x } } };
}

describe('useActiveStop', () => {
  it('starts at the first stop', async () => {
    const { result } = await renderHook(() => useActiveStop(PHONE_STOPS));

    expect(result.current.activeIndex).toBe(0);
  });

  it.each([
    [200, 1],
    [612, 2],
    [2000, 7],
  ])('follows a scroll to %i to the stop %i', async (offset, index) => {
    const { result } = await renderHook(() => useActiveStop(PHONE_STOPS));

    await act(() => result.current.onScroll(scrolledTo(offset)));

    expect(result.current.activeIndex).toBe(index);
  });

  it('keeps the offset that the row last reported, also within a stop', async () => {
    const { result } = await renderHook(() => useActiveStop(PHONE_STOPS));

    await act(() => result.current.onScroll(scrolledTo(100)));
    await act(() => result.current.onScroll(scrolledTo(150)));

    expect(result.current.offset.current).toBe(150);
  });

  it('stays at a stop that the row still exists for when the stops become fewer', async () => {
    const { result, rerender } = await renderHook(
      ({ stops }: { stops: readonly number[] }) => useActiveStop(stops),
      { initialProps: { stops: PHONE_STOPS } },
    );
    await act(() => result.current.onScroll(scrolledTo(2090)));

    await rerender({ stops: TABLET_STOPS });

    expect(result.current.activeIndex).toBe(TABLET_STOPS.length - 1);
  });
});
