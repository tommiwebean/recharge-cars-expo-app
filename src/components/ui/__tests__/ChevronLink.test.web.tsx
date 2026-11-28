import { render, screen } from '@testing-library/react';

import { ChevronLink } from '../ChevronLink';

describe('ChevronLink on the web', () => {
  it('is a link to its page, named by its label and description', () => {
    render(<ChevronLink href="/" label="Learn" description="about XC90 Recharge" />);

    const link = screen.getByRole('link', { name: 'Learn about XC90 Recharge' });
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/');
  });

  it('hides its chevron from assistive technology', () => {
    render(<ChevronLink href="/" label="Learn" description="about XC90 Recharge" />);

    const chevron = screen.getByRole('link').querySelector('svg');
    expect(chevron).not.toBeNull();
    expect(chevron?.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
