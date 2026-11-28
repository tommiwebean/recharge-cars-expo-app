import {
  fireEvent,
  isHiddenFromAccessibility,
  render,
  screen,
} from '@testing-library/react-native';
import { View } from 'react-native';

import { IconButton } from '../IconButton';

describe('IconButton', () => {
  it('is a button named by its label, with its icon hidden from assistive technology', async () => {
    await render(
      <IconButton label="Next cars" onPress={jest.fn()}>
        <View testID="icon" />
      </IconButton>,
    );

    expect(screen.getByRole('button', { name: 'Next cars' })).toBeEnabled();
    const icon = screen.getByTestId('icon', { includeHiddenElements: true });
    expect(isHiddenFromAccessibility(icon)).toBe(true);
  });

  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    await render(<IconButton label="Next cars" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Next cars' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is disabled and ignores presses when disabled', async () => {
    const onPress = jest.fn();
    await render(<IconButton label="Next cars" onPress={onPress} disabled />);

    const button = screen.getByRole('button', { name: 'Next cars' });
    await fireEvent.press(button);

    expect(button).toBeDisabled();
    expect(onPress).not.toHaveBeenCalled();
  });
});
