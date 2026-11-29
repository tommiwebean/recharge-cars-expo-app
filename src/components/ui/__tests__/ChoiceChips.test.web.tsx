import { fireEvent, render, screen, within } from '@testing-library/react';

import { ChoiceChips } from '../ChoiceChips';
import { HOVERED_BACKGROUND, PRESSED_TRANSFORM } from './webFeedback';

const options = [
  { value: 'all', label: 'All' },
  { value: 'red', label: 'Red' },
  { value: 'blue', label: 'Blue' },
] as const;

describe('ChoiceChips on the web', () => {
  it('is a named group of toggle buttons, with the chosen chip pressed', () => {
    render(<ChoiceChips label="Colour" options={options} selected="red" onSelect={jest.fn()} />);

    const group = screen.getByRole('group', { name: 'Colour' });
    expect(
      within(group)
        .getAllByRole('button')
        .map((chip) => chip.textContent),
    ).toEqual(['All', 'Red', 'Blue']);
    expect(screen.getByRole('button', { name: 'Red' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'All' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('gives a chip a light background under the pointer, and shrinks it a little while pressed', () => {
    render(<ChoiceChips label="Colour" options={options} selected="red" onSelect={jest.fn()} />);
    const chip = screen.getByRole('button', { name: 'Blue' });

    fireEvent.mouseEnter(chip);
    expect(getComputedStyle(chip).backgroundColor).toBe(HOVERED_BACKGROUND);

    fireEvent.keyDown(chip, { key: 'Enter' });
    expect(getComputedStyle(chip).transform).toBe(PRESSED_TRANSFORM);
  });

  // The chosen chip is filled, so a light background would hide it.
  it('underlines the label of the chosen chip under the pointer', () => {
    render(<ChoiceChips label="Colour" options={options} selected="red" onSelect={jest.fn()} />);
    const chip = screen.getByRole('button', { name: 'Red' });

    fireEvent.mouseEnter(chip);

    // jsdom computes the shorthand of text-decoration-line.
    expect(getComputedStyle(within(chip).getByText('Red')).textDecoration).toBe('underline');
  });
});
