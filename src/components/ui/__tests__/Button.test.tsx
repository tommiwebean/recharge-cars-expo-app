import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { theme } from '@/theme';

import { Button } from '../Button';

describe('Button', () => {
  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    await render(<Button label="Try again" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('has the touch target of a control', async () => {
    await render(<Button label="Try again" onPress={jest.fn()} />);

    const button = screen.getByRole('button', { name: 'Try again' });
    expect(StyleSheet.flatten(button.props.style)).toMatchObject({
      minHeight: theme.sizes.touchTarget,
    });
  });

  it('shows its busy label and reports itself busy and disabled while busy', async () => {
    await render(<Button label="Try again" busyLabel="Trying again…" busy onPress={jest.fn()} />);

    const button = screen.getByRole('button', { name: 'Trying again…' });
    expect(button).toBeBusy();
    expect(button).toBeDisabled();
  });

  it('ignores presses while busy', async () => {
    const onPress = jest.fn();
    await render(<Button label="Try again" busyLabel="Trying again…" busy onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Trying again…' }));

    expect(onPress).not.toHaveBeenCalled();
  });
});
