import { isHiddenFromAccessibility, render, screen } from '@testing-library/react-native';

import { ChevronCircled } from '../ChevronCircled';

describe('ChevronCircled', () => {
  it('is hidden from assistive technology, because the button around it has the name', async () => {
    await render(<ChevronCircled direction="next" />);

    expect(isHiddenFromAccessibility(screen.root)).toBe(true);
  });
});
