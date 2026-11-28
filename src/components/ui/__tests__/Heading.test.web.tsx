import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import type { HostInstance } from 'react-native';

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

  it('takes the focus without becoming a tab stop when a screen holds a ref to it', () => {
    render(
      <Heading level={1} ref={createRef<HostInstance>()}>
        Learn about XC90 Recharge plug-in hybrid
      </Heading>,
    );

    expect(screen.getByRole('heading', { level: 1 }).getAttribute('tabindex')).toBe('-1');
  });

  it('cannot take the focus without a ref', () => {
    render(<Heading level={1}>Recharge cars</Heading>);

    expect(screen.getByRole('heading', { level: 1 }).hasAttribute('tabindex')).toBe(false);
  });
});
