import { fireEvent, render, screen } from '@testing-library/react-native';

import { announce } from '../announce';
import { LoadError } from '../LoadError';

jest.mock('../announce');

const MESSAGE = 'The cars could not be loaded';
const HINT = 'Check your connection and try again.';

function loadError({
  retrying = false,
  onRetry = jest.fn(),
  headingLevel = undefined as 1 | 2 | undefined,
} = {}) {
  return (
    <LoadError
      message={MESSAGE}
      hint={HINT}
      retrying={retrying}
      onRetry={onRetry}
      headingLevel={headingLevel}
    />
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('LoadError', () => {
  it('shows what failed, what to do next and a Try again button', async () => {
    await render(loadError());

    expect(screen.getByText(MESSAGE)).toBeOnTheScreen();
    expect(screen.getByText(HINT)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });

  it('tries again when Try again is pressed', async () => {
    const onRetry = jest.fn();
    await render(loadError({ onRetry }));

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('announces the error once when it appears', async () => {
    const { rerender } = await render(loadError());
    await rerender(loadError());

    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith(`${MESSAGE}. ${HINT}`);
  });

  it('keeps the error on screen with a busy button while a retry runs', async () => {
    await render(loadError({ retrying: true }));

    expect(screen.getByText(MESSAGE)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Trying again…' })).toBeBusy();
  });

  it('announces the error again when a retry fails', async () => {
    const { rerender } = await render(loadError());

    await rerender(loadError({ retrying: true }));
    expect(announce).toHaveBeenCalledTimes(1);

    await rerender(loadError());
    expect(announce).toHaveBeenCalledTimes(2);
  });

  it('shows the message as the page heading when it is the whole page', async () => {
    await render(loadError({ headingLevel: 1 }));

    expect(screen.getByRole('heading', { name: MESSAGE })).toBeOnTheScreen();
  });
});
