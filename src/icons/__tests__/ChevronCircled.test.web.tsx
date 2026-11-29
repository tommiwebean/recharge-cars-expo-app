import { render } from '@testing-library/react';

import { ChevronCircled } from '../ChevronCircled';

describe('ChevronCircled on the web', () => {
  it('leaves its circle open, so the button’s background shows through it under the pointer', () => {
    const { container } = render(<ChevronCircled direction="next" />);

    expect(container.querySelector('circle')?.getAttribute('fill')).toBe('none');
  });
});
