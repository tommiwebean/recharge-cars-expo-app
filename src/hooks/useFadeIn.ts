import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';

import { theme } from '@/theme';

import { NATIVE_DRIVER } from './nativeDriver';
import { useReduceMotion } from './useReduceMotion';

/**
 * An opacity for content that a new result replaces, such as the filtered cars. `fadeIn` makes the
 * content transparent and fades it in over 200 ms; with reduced motion it leaves the content as it
 * is (WCAG 2.3.3).
 */
export function useFadeIn() {
  const reduceMotion = useReduceMotion();
  const [opacity] = useState(() => new Animated.Value(1));
  const fade = useRef<Animated.CompositeAnimation>(null);

  useEffect(() => () => fade.current?.stop(), []);

  const fadeIn = useCallback(() => {
    if (reduceMotion) return;
    fade.current?.stop();
    opacity.setValue(0);
    fade.current = Animated.timing(opacity, {
      toValue: 1,
      duration: theme.motion.fadeIn,
      useNativeDriver: NATIVE_DRIVER,
    });
    fade.current.start();
  }, [opacity, reduceMotion]);

  return { opacity, fadeIn };
}
