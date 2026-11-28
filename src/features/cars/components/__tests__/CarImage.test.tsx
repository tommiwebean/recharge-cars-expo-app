import {
  fireEvent,
  isHiddenFromAccessibility,
  render,
  screen,
} from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { CarImage } from '../CarImage';

const HIDDEN = { includeHiddenElements: true };

describe('CarImage', () => {
  it("shows the car's image, hidden from screen readers because the heading names the car", async () => {
    await render(<CarImage imageUrl="/images/xc90_recharge.jpg" />);

    const image = screen.getByTestId('car-image', HIDDEN);
    expect(isHiddenFromAccessibility(image)).toBe(true);
    expect(screen.queryByTestId('car-image-placeholder', HIDDEN)).toBeNull();
  });

  it('shows a placeholder in the 4:3 frame for an image it does not have', async () => {
    await render(<CarImage imageUrl="/images/ex30.jpg" />);

    const placeholder = screen.getByTestId('car-image-placeholder', HIDDEN);
    expect(StyleSheet.flatten(placeholder.parent?.props.style)).toMatchObject({
      aspectRatio: 4 / 3,
    });
    expect(screen.queryByTestId('car-image', HIDDEN)).toBeNull();
  });

  it('shows the placeholder in the same frame when the image fails to load', async () => {
    await render(<CarImage imageUrl="https://example.com/cars/ex30.jpg" />);
    const frame = screen.getByTestId('car-image', HIDDEN).parent;

    // expo-image reads the failure from the native event, as the platforms send it.
    await fireEvent(screen.getByTestId('car-image', HIDDEN), 'error', {
      nativeEvent: { error: 'Not found' },
    });

    expect(screen.getByTestId('car-image-placeholder', HIDDEN).parent).toBe(frame);
    expect(screen.queryByTestId('car-image', HIDDEN)).toBeNull();
  });
});
