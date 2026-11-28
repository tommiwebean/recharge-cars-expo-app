import { fireEvent, render, screen } from '@testing-library/react';

import { Button } from '../Button';

describe('Button on the web', () => {
  it('calls onPress when clicked', () => {
    const onPress = jest.fn();
    render(<Button label="Try again" onPress={onPress} />);

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('stays focusable while busy, with aria-disabled rather than disabled', () => {
    render(<Button label="Try again" busyLabel="Trying again…" busy onPress={jest.fn()} />);

    const button = screen.getByRole('button', { name: 'Trying again…' });
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.tabIndex).toBe(0);
  });

  it('keeps the focus when it turns busy (WCAG 2.4.3)', () => {
    const onPress = jest.fn();
    const { rerender } = render(
      <Button label="Try again" busyLabel="Trying again…" onPress={onPress} />,
    );
    const button = screen.getByRole('button', { name: 'Try again' });
    button.focus();

    rerender(<Button label="Try again" busyLabel="Trying again…" busy onPress={onPress} />);

    expect(document.activeElement).toBe(button);
    expect(button.textContent).toBe('Trying again…');
  });

  it('ignores clicks while busy', () => {
    const onPress = jest.fn();
    render(<Button label="Try again" busyLabel="Trying again…" busy onPress={onPress} />);

    fireEvent.click(screen.getByRole('button', { name: 'Trying again…' }));

    expect(onPress).not.toHaveBeenCalled();
  });
});
