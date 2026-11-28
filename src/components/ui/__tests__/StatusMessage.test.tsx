import { render, screen } from '@testing-library/react-native';

import { announce } from '../announce';
import { StatusMessage } from '../StatusMessage';

jest.mock('../announce');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('StatusMessage', () => {
  it('shows its message and announces it once, because iOS and Android have no status role', async () => {
    const { rerender } = await render(<StatusMessage message="There are no cars to show." />);
    await rerender(<StatusMessage message="There are no cars to show." />);

    expect(screen.getByText('There are no cars to show.')).toBeOnTheScreen();
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith('There are no cars to show.');
  });

  it('stays silent while it has no message', async () => {
    await render(<StatusMessage message={undefined} />);

    expect(announce).not.toHaveBeenCalled();
  });
});
