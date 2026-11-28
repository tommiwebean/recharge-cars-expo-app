import { useRef } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';

import { IconButton } from '@/components/ui/IconButton';
import { useFocusHandover } from '@/components/ui/useFocusHandover';
import { ChevronCircled } from '@/icons/ChevronCircled';
import { theme } from '@/theme';

type Props = {
  /** The stop that the row is at. */
  activeIndex: number;
  lastIndex: number;
  /** Scrolls the row to a stop. */
  onMove: (index: number) => void;
  /** The row's padding, so that the buttons line up with the cards. */
  padding: number;
};

/**
 * The design's previous and next buttons below the row, on the right: a mouse cannot swipe
 * (WCAG 2.5.7). Each moves the row by one stop, and the one at an end of the row is disabled.
 */
export function CarouselButtons({ activeIndex, lastIndex, onMove, padding }: Props) {
  const previous = useRef<HostInstance>(null);
  const next = useRef<HostInstance>(null);
  const handOver = useFocusHandover();

  function move(step: -1 | 1) {
    const target = activeIndex + step;
    onMove(target);
    // At an end of the row the pressed button becomes disabled, so it hands the focus to the
    // other button (WCAG 2.4.3).
    const [pressed, other] =
      step < 0 ? [previous.current, next.current] : [next.current, previous.current];
    const reachesEnd = step < 0 ? target === 0 : target === lastIndex;
    if (reachesEnd && pressed !== null && other !== null) handOver(pressed, other);
  }

  return (
    <View style={[styles.buttons, { paddingHorizontal: padding }]}>
      <IconButton
        ref={previous}
        label="Previous cars"
        disabled={activeIndex === 0}
        onPress={() => move(-1)}
      >
        <ChevronCircled direction="previous" disabled={activeIndex === 0} />
      </IconButton>
      <IconButton
        ref={next}
        label="Next cars"
        disabled={activeIndex === lastIndex}
        onPress={() => move(1)}
      >
        <ChevronCircled direction="next" disabled={activeIndex === lastIndex} />
      </IconButton>
    </View>
  );
}

const styles = StyleSheet.create({
  buttons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xl,
  },
});
