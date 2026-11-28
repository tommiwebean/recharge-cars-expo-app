import { render, screen } from '@testing-library/react-native';

import { Heading } from '../Heading';

describe('Heading', () => {
  it('exposes the heading role and its text', async () => {
    await render(<Heading level={1}>Recharge cars</Heading>);

    expect(screen.getByRole('heading', { name: 'Recharge cars' })).toBeOnTheScreen();
  });
});
