import { fireEvent, render, screen, within } from '@testing-library/react';

import { PaginationDots } from '../PaginationDots';
import { HOVERED_BACKGROUND, PRESSED_TRANSFORM } from './webFeedback';

const pages = ['Red car', 'Blue car', 'Green car'];

describe('PaginationDots on the web', () => {
  it('is a named group of buttons, where the dot of the page in view is the current one', () => {
    render(
      <PaginationDots label="Choose cars" pages={pages} activeIndex={1} onSelect={jest.fn()} />,
    );

    const group = screen.getByRole('group', { name: 'Choose cars' });
    expect(within(group).getAllByRole('button')).toHaveLength(3);
    const current = screen.getByRole('button', { name: 'Blue car, 2 of 3' });
    expect(current.getAttribute('aria-current')).toBe('true');
    expect(
      screen.getByRole('button', { name: 'Red car, 1 of 3' }).hasAttribute('aria-current'),
    ).toBe(false);
  });

  it('gives a dot a light background under the pointer, and shrinks it a little while pressed', () => {
    render(
      <PaginationDots label="Choose cars" pages={pages} activeIndex={1} onSelect={jest.fn()} />,
    );
    const dot = screen.getByRole('button', { name: 'Red car, 1 of 3' });

    fireEvent.mouseEnter(dot);
    expect(getComputedStyle(dot).backgroundColor).toBe(HOVERED_BACKGROUND);

    fireEvent.keyDown(dot, { key: 'Enter' });
    expect(getComputedStyle(dot).transform).toBe(PRESSED_TRANSFORM);
  });
});
