import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

import { theme } from '@/theme';

import { NATIVE_DRIVER } from './nativeDriver';
import { useReduceMotion } from './useReduceMotion';

/** How far a pulse dims its content: enough to see, never a flash. */
const PULSE_OPACITY = 0.6;

/**
 * An opacity that pulses gently while something loads, such as the skeleton of the car list, a
 * beat every 800 ms. With reduced motion it stays still (WCAG 2.3.3).
 */
export function usePulse() {
  const reduceMotion = useReduceMotion();
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduceMotion) return;
    const beat = theme.motion.pulse / 2;
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: PULSE_OPACITY,
          duration: beat,
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.timing(opacity, { toValue: 1, duration: beat, useNativeDriver: NATIVE_DRIVER }),
      ]),
    );
    pulse.start();
    return () => {
      pulse.stop();
      opacity.setValue(1);
    };
  }, [opacity, reduceMotion]);

  return opacity;
}
