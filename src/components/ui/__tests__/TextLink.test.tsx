import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

import { TextLink } from '../TextLink';

async function renderLinkToHome() {
  await renderRouter(
    {
      index: () => <Text>All cars</Text>,
      'learn/xc90-recharge': () => <TextLink href="/">Back to all cars</TextLink>,
    },
    { initialUrl: '/learn/xc90-recharge' },
  );
}

describe('TextLink', () => {
  it('is a button named by its text on iOS and Android', async () => {
    await renderLinkToHome();

    expect(screen.getByRole('button', { name: 'Back to all cars' })).toBeOnTheScreen();
  });

  it('has the touch target of a control', async () => {
    await renderLinkToHome();

    const link = screen.getByRole('button', { name: 'Back to all cars' });
    expect(StyleSheet.flatten(link.props.style)).toMatchObject({
      minHeight: theme.sizes.touchTarget,
    });
  });

  it('opens its page when pressed', async () => {
    await renderLinkToHome();

    await fireEvent.press(screen.getByRole('button', { name: 'Back to all cars' }));

    expect(screen).toHavePathname('/');
    expect(screen.getByText('All cars')).toBeOnTheScreen();
  });
});
