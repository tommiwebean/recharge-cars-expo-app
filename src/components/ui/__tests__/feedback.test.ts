import type { PressableStateCallbackType } from 'react-native';

import { theme } from '@/theme';

import { hoverFeedback, isHovered, pressFeedback } from '../feedback';

/** Pressable's state as React Native Web reports it, with the pointer's hover. */
function webState(pressed: boolean, hovered: boolean) {
  return { pressed, hovered } as PressableStateCallbackType;
}

describe('the feedback of a control', () => {
  it('gives a control under the pointer a light background', () => {
    expect(hoverFeedback(webState(false, true))).toEqual({
      backgroundColor: theme.colors.decorative.hover,
    });
    expect(hoverFeedback(webState(false, false))).toBeUndefined();
  });

  it('finds no pointer on iOS and Android, whose Pressable reports no hover', () => {
    expect(isHovered({ pressed: false } as PressableStateCallbackType)).toBe(false);
  });

  it('shrinks a pressed control a little instead of dimming it', () => {
    expect(pressFeedback(webState(true, false))).toEqual({
      transform: [{ scale: theme.sizes.pressedScale }],
    });
    expect(pressFeedback(webState(false, false))).toBeUndefined();
  });
});
