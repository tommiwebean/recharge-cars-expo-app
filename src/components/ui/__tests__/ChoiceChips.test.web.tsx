import { render, screen, within } from '@testing-library/react';

import { ChoiceChips } from '../ChoiceChips';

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
});
