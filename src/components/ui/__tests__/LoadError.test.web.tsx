import { render, screen } from '@testing-library/react';

import { LoadError } from '../LoadError';

const MESSAGE = 'The cars could not be loaded.';
const HINT = 'Check your connection and try again.';

function loadError({ retrying = false } = {}) {
  return <LoadError message={MESSAGE} hint={HINT} retrying={retrying} onRetry={jest.fn()} />;
}

describe('LoadError on the web', () => {
  it('puts what failed and what to do next in an alert', () => {
    render(loadError());

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain(MESSAGE);
    expect(alert.textContent).toContain(HINT);
  });

  it('inserts a new alert when a retry fails, so the browser announces it again', () => {
    const { rerender } = render(loadError());
    const firstAlert = screen.getByRole('alert');

    rerender(loadError({ retrying: true }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText(MESSAGE)).toBeTruthy();

    rerender(loadError());
    expect(screen.getByRole('alert')).not.toBe(firstAlert);
  });

  it('keeps the focus on Try again through a retry (WCAG 2.4.3)', () => {
    const { rerender } = render(loadError());
    const button = screen.getByRole('button', { name: 'Try again' });
    button.focus();

    rerender(loadError({ retrying: true }));
    expect(document.activeElement).toBe(button);

    rerender(loadError());
    expect(document.activeElement).toBe(button);
  });
});
