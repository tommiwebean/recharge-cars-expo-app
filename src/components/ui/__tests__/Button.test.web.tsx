import { fireEvent, render, screen } from '@testing-library/react';

import { Button } from '../Button';
import { HOVERED_BACKGROUND, PRESSED_TRANSFORM } from './webFeedback';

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

  it('gets a light background under the pointer, and shrinks a little while pressed', () => {
    render(<Button label="Try again" onPress={jest.fn()} />);
    const button = screen.getByRole('button', { name: 'Try again' });

    fireEvent.mouseEnter(button);
    expect(getComputedStyle(button).backgroundColor).toBe(HOVERED_BACKGROUND);

    fireEvent.mouseDown(button);
    expect(getComputedStyle(button).transform).toBe(PRESSED_TRANSFORM);

    fireEvent.mouseUp(button);
    fireEvent.mouseLeave(button);
    expect(getComputedStyle(button).transform).toBe('');
    expect(getComputedStyle(button).backgroundColor).not.toBe(HOVERED_BACKGROUND);
  });

  it('stays as it is under the pointer and when pressed while busy', () => {
    render(<Button label="Try again" busy busyLabel="Trying again" onPress={jest.fn()} />);
    const button = screen.getByRole('button', { name: 'Trying again' });

    fireEvent.mouseEnter(button);
    fireEvent.mouseDown(button);

    expect(getComputedStyle(button).backgroundColor).not.toBe(HOVERED_BACKGROUND);
    expect(getComputedStyle(button).transform).toBe('');
  });
});
