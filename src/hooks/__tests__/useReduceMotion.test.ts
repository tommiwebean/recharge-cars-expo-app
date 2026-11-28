import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { logWarning } from '@/lib/logError';

import { useReduceMotion } from '../useReduceMotion';

jest.mock('@/lib/logError');

type Listener = (enabled: boolean) => void;

const remove = jest.fn();
let listeners: Listener[] = [];

/** The system's answer to the first query, which a test settles when it wants. */
function answerQuery() {
  const answer = Promise.withResolvers<boolean>();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockReturnValue(answer.promise);
  return answer;
}

/** Tells the subscribers that the system setting changed, as iOS and Android do. */
function changeSetting(enabled: boolean) {
  for (const listener of listeners) listener(enabled);
}

beforeEach(() => {
  jest.clearAllMocks();
  listeners = [];
  jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, listener) => {
    listeners.push(listener as Listener);
    return { remove };
  });
});

describe('useReduceMotion', () => {
  it('has no preference until the system answers, then follows its answer', async () => {
    const answer = answerQuery();
    const { result } = await renderHook(() => useReduceMotion());

    expect(result.current).toBe(false);

    await act(async () => answer.resolve(true));

    expect(result.current).toBe(true);
  });

  it('follows a change of the system setting', async () => {
    answerQuery().resolve(false);
    const { result } = await renderHook(() => useReduceMotion());

    await act(async () => changeSetting(true));

    expect(result.current).toBe(true);
  });

  it('keeps a change that arrives before the first answer', async () => {
    const answer = answerQuery();
    const { result } = await renderHook(() => useReduceMotion());

    await act(async () => changeSetting(true));
    await act(async () => answer.resolve(false));

    expect(result.current).toBe(true);
  });

  it('shares one subscription between its users and removes it with the last', async () => {
    answerQuery().resolve(false);
    const first = await renderHook(() => useReduceMotion());
    const second = await renderHook(() => useReduceMotion());

    expect(AccessibilityInfo.addEventListener).toHaveBeenCalledTimes(1);

    await first.unmount();
    expect(remove).not.toHaveBeenCalled();

    await second.unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('counts a failed query as no preference, and warns about it', async () => {
    const answer = answerQuery();
    const { result } = await renderHook(() => useReduceMotion());
    const failure = new Error('No accessibility service');

    await act(async () => answer.reject(failure));

    expect(result.current).toBe(false);
    expect(logWarning).toHaveBeenCalledWith(
      'reduce motion',
      expect.stringContaining('No accessibility service'),
    );
  });
});
