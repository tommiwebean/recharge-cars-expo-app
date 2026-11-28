import { render, screen } from '@testing-library/react';

import { Heading } from '../Heading';

describe('Heading on the web', () => {
  it.each([
    [1, 'H1'],
    [2, 'H2'],
  ] as const)('renders level %i as an <%s>', (level, tagName) => {
    render(<Heading level={level}>Recharge cars</Heading>);

    const heading = screen.getByRole('heading', { name: 'Recharge cars', level });
    expect(heading.tagName).toBe(tagName);
  });
});
