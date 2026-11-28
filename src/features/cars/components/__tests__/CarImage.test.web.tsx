import { render } from '@testing-library/react';

import { CarImage } from '../CarImage';

describe('CarImage on the web', () => {
  it('is a decorative image: an <img> with an empty alt, inside a hidden frame', () => {
    const { container } = render(<CarImage imageUrl="https://example.com/cars/ex30.jpg" />);

    const image = container.querySelector('img');
    expect(image?.getAttribute('alt')).toBe('');
    expect(image?.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
