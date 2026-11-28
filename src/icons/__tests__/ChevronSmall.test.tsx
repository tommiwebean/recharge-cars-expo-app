import { isHiddenFromAccessibility, render, screen } from '@testing-library/react-native';

import { ChevronSmall } from '../ChevronSmall';

describe('ChevronSmall', () => {
  it('is hidden from assistive technology, because it only decorates a link', async () => {
    await render(<ChevronSmall />);

    expect(isHiddenFromAccessibility(screen.root)).toBe(true);
  });
});
