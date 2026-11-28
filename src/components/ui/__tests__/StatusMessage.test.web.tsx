import { render, screen } from '@testing-library/react';

import { StatusMessage } from '../StatusMessage';

describe('StatusMessage on the web', () => {
  it('is a status region from the start, so the browser announces the message when it arrives', () => {
    const { rerender } = render(<StatusMessage message={undefined} />);
    const region = screen.getByRole('status');
    expect(region.textContent).toBe('');

    rerender(<StatusMessage message="There are no cars to show." />);

    expect(screen.getByRole('status')).toBe(region);
    expect(region.textContent).toBe('There are no cars to show.');
  });
});
