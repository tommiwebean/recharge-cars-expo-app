import { fireEvent, render, screen } from '@testing-library/react';

import { TextLink } from '../TextLink';
import { HOVERED_BACKGROUND, PRESSED_TRANSFORM } from './webFeedback';

describe('TextLink on the web', () => {
  it('is a link to its page, named by its text', () => {
    render(<TextLink href="/">Back to all cars</TextLink>);

    const link = screen.getByRole('link', { name: 'Back to all cars' });
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/');
  });

  it('gets a light background under the pointer, and shrinks a little while pressed', () => {
    render(<TextLink href="/">Back to all cars</TextLink>);
    const link = screen.getByRole('link', { name: 'Back to all cars' });
    // Expo Router's Link drops a style function, so the feedback is on the view inside the link.
    const inside = link.firstElementChild as Element;

    fireEvent.mouseEnter(link);
    expect(getComputedStyle(inside).backgroundColor).toBe(HOVERED_BACKGROUND);

    fireEvent.keyDown(link, { key: 'Enter' });
    expect(getComputedStyle(inside).transform).toBe(PRESSED_TRANSFORM);
  });
});
