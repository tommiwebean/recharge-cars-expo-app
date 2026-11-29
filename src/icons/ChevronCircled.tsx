import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { theme } from '@/theme';

/** The view box of the design's icon, drawn at the same size in points. */
const SIZE = 40;

/** The chevron of the design's icon, which points to the next cars, and its mirror image. */
const CHEVRONS = {
  next: 'M17.5 12.9L24.9 20.1L17.5 27.1',
  previous: 'M22.5 12.9L15.1 20.1L22.5 27.1',
} as const;

type Props = { direction: keyof typeof CHEVRONS; disabled?: boolean };

/**
 * The design's circled chevron (`docs/chevron-circled.svg` in the brief), for the previous and next
 * buttons. The design fills the circle with white; here it is open, which looks the same on the
 * page and lets the button's background show through under the pointer. The button names itself,
 * so the icon is hidden from assistive technology; the wrapping view carries `aria-hidden`, because
 * React Native turns that into the iOS and Android equivalents only on its own views.
 */
export function ChevronCircled({ direction, disabled = false }: Props) {
  const color = disabled ? theme.colors.indicator.controlDisabled : theme.colors.indicator.control;

  return (
    <View aria-hidden>
      <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <Circle cx={20} cy={20} r={18.5} fill="none" stroke={color} />
        <Path
          d={CHEVRONS[direction]}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
