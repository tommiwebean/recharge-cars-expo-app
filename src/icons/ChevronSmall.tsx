import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { theme } from '@/theme';

/** The view box of the design's icon, drawn at the same size in points. */
const SIZE = 11;

type Props = { color?: string };

/**
 * The design's small chevron (`docs/chevron-small.svg` in the brief), which follows a link label.
 * It only decorates, so it is hidden from assistive technology. The wrapping view carries
 * `aria-hidden`, because React Native turns that into the iOS and Android equivalents only on its
 * own views, not on the SVG view.
 */
export function ChevronSmall({ color = theme.colors.text.link }: Props) {
  return (
    <View aria-hidden>
      <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <Path
          d="M2 1.5l4 4-4 4"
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
