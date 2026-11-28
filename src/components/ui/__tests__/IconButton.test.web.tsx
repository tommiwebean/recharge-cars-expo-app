import { render, screen } from '@testing-library/react';

import { IconButton } from '../IconButton';

describe('IconButton on the web', () => {
  it('is a <button> that takes the focus', () => {
    render(<IconButton label="Next cars" onPress={jest.fn()} />);

    const button = screen.getByRole('button', { name: 'Next cars' });
    button.focus();

    expect(button.tagName).toBe('BUTTON');
    expect(document.activeElement).toBe(button);
  });

  it('is a disabled <button> when disabled', () => {
    render(<IconButton label="Next cars" onPress={jest.fn()} disabled />);

    expect(screen.getByRole('button', { name: 'Next cars' }).hasAttribute('disabled')).toBe(true);
  });
});
