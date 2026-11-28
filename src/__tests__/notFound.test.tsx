import { renderRouter, screen } from 'expo-router/testing-library';

describe('an unknown address', () => {
  it('shows "Page not found" with the way back to all cars', async () => {
    await renderRouter('./src/app', { initialUrl: '/no-such-page' });

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Back to all cars' })).toBeOnTheScreen();
  });
});
