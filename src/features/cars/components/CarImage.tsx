import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/theme';

import { resolveCarImage } from '../carImages';

type Props = { imageUrl: string };

/**
 * A car's image in the design's 4:3 frame. It only decorates, because the card's heading names the
 * car, so the frame is hidden from screen readers and the web gets `alt=""`. Without an image, or
 * when it fails to load, the frame shows a placeholder at the same size.
 */
export function CarImage({ imageUrl }: Props) {
  const source = resolveCarImage(imageUrl);
  const [failedUrl, setFailedUrl] = useState<string>();

  return (
    <View aria-hidden style={styles.frame}>
      {source === undefined || failedUrl === imageUrl ? (
        <View testID="car-image-placeholder" style={styles.placeholder} />
      ) : (
        <Image
          testID="car-image"
          source={source}
          // expo-image takes the web's alt from accessibilityLabel; an empty one marks decoration.
          accessibilityLabel=""
          contentFit="cover"
          style={StyleSheet.absoluteFill}
          onError={() => setFailedUrl(imageUrl)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 4 / 3,
    overflow: 'hidden',
  },
  placeholder: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: theme.colors.decorative.imagePlaceholder,
  },
});
