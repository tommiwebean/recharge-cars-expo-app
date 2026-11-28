import { render, screen } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

import { TextScreen } from '../TextScreen';

describe('TextScreen', () => {
  it('holds its content in a column of readable width, whatever the window width', async () => {
    await render(
      <TextScreen>
        <Text>Car not found</Text>
      </TextScreen>,
    );

    const column = screen.getByText('Car not found').parent;
    expect(StyleSheet.flatten(column?.props.style)).toMatchObject({
      width: '100%',
      maxWidth: theme.sizes.readableWidth,
      alignSelf: 'center',
    });
  });

  it('paints the theme background itself, as the error screen sits outside the navigation stack', async () => {
    await render(
      <TextScreen>
        <Text>Something went wrong</Text>
      </TextScreen>,
    );

    expect(StyleSheet.flatten(screen.root?.props.style)).toMatchObject({
      backgroundColor: theme.colors.background,
    });
  });
});
