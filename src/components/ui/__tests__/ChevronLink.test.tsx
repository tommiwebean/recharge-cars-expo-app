import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

import { ChevronLink } from '../ChevronLink';

async function renderLearnLink(description?: string) {
  await renderRouter(
    {
      index: () => <Text>All cars</Text>,
      'cars/xc90-recharge': () => <ChevronLink href="/" label="Learn" description={description} />,
    },
    { initialUrl: '/cars/xc90-recharge' },
  );
}

describe('ChevronLink', () => {
  it('is a button whose name starts with its visible label (WCAG 2.5.3)', async () => {
    await renderLearnLink('about XC90 Recharge');

    expect(screen.getByRole('button', { name: 'Learn about XC90 Recharge' })).toBeOnTheScreen();
    expect(screen.getByText('Learn')).toBeOnTheScreen();
  });

  it('is named by its label when it has no description', async () => {
    await renderLearnLink();

    expect(screen.getByRole('button', { name: 'Learn' })).toBeOnTheScreen();
  });

  it('has the touch target of a control', async () => {
    await renderLearnLink('about XC90 Recharge');

    const link = screen.getByRole('button', { name: 'Learn about XC90 Recharge' });
    expect(StyleSheet.flatten(link.props.style)).toMatchObject({
      minHeight: theme.sizes.touchTarget,
    });
  });

  it('opens its page when pressed', async () => {
    await renderLearnLink('about XC90 Recharge');

    await fireEvent.press(screen.getByRole('button', { name: 'Learn about XC90 Recharge' }));

    expect(screen).toHavePathname('/');
  });
});
