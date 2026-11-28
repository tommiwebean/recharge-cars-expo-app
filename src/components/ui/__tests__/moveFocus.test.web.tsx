import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import type { HostInstance } from 'react-native';

import { Heading } from '../Heading';
import { moveFocus } from '../moveFocus';

describe('moveFocus on the web', () => {
  it('moves the focus to the element', () => {
    const ref = createRef<HostInstance>();
    render(
      <Heading level={1} ref={ref}>
        Learn about XC90 Recharge plug-in hybrid
      </Heading>,
    );
    if (ref.current === null) throw new Error('The heading has no element');

    moveFocus(ref.current);

    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }));
  });
});
