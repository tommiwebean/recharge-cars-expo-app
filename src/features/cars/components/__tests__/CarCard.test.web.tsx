import { render, screen } from '@testing-library/react';

import type { Car } from '../../types';
import { CarCard } from '../CarCard';

const xc40: Car = {
  id: 'xc40-bev',
  modelName: 'XC40 Recharge',
  bodyType: 'suv',
  modelType: 'pure electric',
  imageUrl: '/images/xc40_bev.jpg',
};
const NAME = 'XC40 Recharge pure electric';

describe('CarCard on the web', () => {
  it('names the car in an <h2>', () => {
    render(<CarCard car={xc40} layout="inline" />);

    expect(screen.getByRole('heading', { level: 2, name: NAME }).tagName).toBe('H2');
  });

  it.each([
    [`Learn about ${NAME}`, '/learn/xc40-bev'],
    [`Shop ${NAME}`, '/shop/xc40-bev'],
  ])('links "%s" to %s', (name, href) => {
    render(<CarCard car={xc40} layout="inline" />);

    expect(screen.getByRole('link', { name }).getAttribute('href')).toBe(href);
  });

  it('marks the image as decoration with an empty alt', () => {
    const { container } = render(<CarCard car={xc40} layout="inline" />);

    expect(container.querySelector('img')?.getAttribute('alt')).toBe('');
  });
});
