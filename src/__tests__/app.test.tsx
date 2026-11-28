import { renderRouter, screen } from 'expo-router/testing-library';

describe('the app', () => {
  it('opens on the home screen with its heading', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(screen).toHavePathname('/');
    expect(screen.getByRole('heading', { name: 'Recharge cars' })).toBeOnTheScreen();
  });
});
