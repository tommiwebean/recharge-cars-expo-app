import { renderRouter, screen } from 'expo-router/testing-library';
import { StyleSheet } from 'react-native';

import { theme } from '@/theme';

type RenderedElement = ReturnType<typeof screen.getByRole>;

/** The first background colour behind an element: the one its text has to contrast with. */
function backgroundBehind(element: RenderedElement) {
  for (let current: RenderedElement | null = element; current; current = current.parent) {
    const backgroundColor: unknown = StyleSheet.flatten(current.props.style)?.backgroundColor;
    if (backgroundColor !== undefined) return backgroundColor;
  }
  return undefined;
}

describe('the app', () => {
  it('opens on the home screen with its heading', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(screen).toHavePathname('/');
    expect(screen.getByRole('heading', { name: 'Recharge cars' })).toBeOnTheScreen();
  });

  it("shows the screen on the theme's background", async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(backgroundBehind(screen.getByRole('heading', { name: 'Recharge cars' }))).toBe(
      theme.colors.background,
    );
  });
});
