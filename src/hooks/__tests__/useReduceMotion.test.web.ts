import { renderHook } from '@testing-library/react';
import { act, createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { useReduceMotion } from '../useReduceMotion';

const QUERY = '(prefers-reduced-motion: reduce)';

/** A browser's media query for reduced motion, which a test can change. */
function stubMediaQuery(matches: boolean) {
  const listeners = new Set<() => void>();
  const media = {
    matches,
    addEventListener: jest.fn((_type: 'change', listener: () => void) => listeners.add(listener)),
    removeEventListener: jest.fn((_type: 'change', listener: () => void) =>
      listeners.delete(listener),
    ),
  };
  const matchMedia = jest.fn((query: string) => {
    if (query !== QUERY) throw new Error(`Unexpected media query ${query}`);
    return media;
  });
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: matchMedia });

  return {
    media,
    change(next: boolean) {
      media.matches = next;
      for (const listener of listeners) listener();
    },
  };
}

describe('useReduceMotion on the web', () => {
  it.each([true, false])('follows the browser setting %s', (matches) => {
    stubMediaQuery(matches);

    const { result } = renderHook(() => useReduceMotion());

    expect(result.current).toBe(matches);
  });

  it('follows a change of the browser setting', () => {
    const query = stubMediaQuery(false);
    const { result } = renderHook(() => useReduceMotion());

    act(() => query.change(true));

    expect(result.current).toBe(true);
  });

  it('stops listening when it unmounts', () => {
    const { media } = stubMediaQuery(false);
    const { unmount } = renderHook(() => useReduceMotion());
    const [, listener] = media.addEventListener.mock.calls[0] ?? [];

    unmount();

    expect(media.removeEventListener).toHaveBeenCalledWith('change', listener);
  });

  it('has no preference on the pre-rendered page, which has no browser to ask', () => {
    stubMediaQuery(true);

    function Motion() {
      return createElement('p', null, useReduceMotion() ? 'reduced' : 'full');
    }

    expect(renderToString(createElement(Motion))).toBe('<p>full</p>');
  });
});
