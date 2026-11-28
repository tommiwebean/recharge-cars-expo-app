import { render, screen } from '@testing-library/react';

import { TextLink } from '../TextLink';

describe('TextLink on the web', () => {
  it('is a link to its page, named by its text', () => {
    render(<TextLink href="/">Back to all cars</TextLink>);

    const link = screen.getByRole('link', { name: 'Back to all cars' });
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/');
  });
});
