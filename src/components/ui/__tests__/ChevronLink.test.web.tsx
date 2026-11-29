import { fireEvent, render, screen, within } from '@testing-library/react';

import { ChevronLink } from '../ChevronLink';
import { PRESSED_TRANSFORM } from './webFeedback';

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

  it('underlines its label under the pointer, and shrinks a little while pressed', () => {
    render(<ChevronLink href="/" label="Learn" description="about XC90 Recharge" />);
    const link = screen.getByRole('link', { name: 'Learn about XC90 Recharge' });
    // Expo Router's Link drops a style function, so the feedback is on the view inside the link.
    const inside = link.firstElementChild as Element;

    fireEvent.mouseEnter(link);
    // jsdom computes the shorthand of text-decoration-line.
    expect(getComputedStyle(within(link).getByText('Learn')).textDecoration).toBe('underline');

    fireEvent.keyDown(link, { key: 'Enter' });
    expect(getComputedStyle(inside).transform).toBe(PRESSED_TRANSFORM);
  });
});
