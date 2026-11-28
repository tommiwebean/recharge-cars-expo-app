import { generateMetadata } from '@/app/index';
import {
  generateMetadata as generateLearnMetadata,
  generateStaticParams as generateLearnParams,
} from '@/app/learn/[id]';
import {
  generateMetadata as generateShopMetadata,
  generateStaticParams as generateShopParams,
} from '@/app/shop/[id]';

import shippedCars from '../../public/api/cars.json';

describe('route metadata', () => {
  it('titles the home page "Recharge cars"', () => {
    expect(generateMetadata()).toEqual({ title: 'Recharge cars' });
  });

  it.each([
    ['learn', generateLearnMetadata, 'Learn about XC40 Recharge pure electric'],
    ['shop', generateShopMetadata, 'Shop XC40 Recharge pure electric'],
  ])('titles the %s page of a car after the car', (_intent, generateCarMetadata, title) => {
    expect(generateCarMetadata(undefined, { id: 'xc40-bev' })).toEqual({ title });
  });

  it.each([generateLearnMetadata, generateShopMetadata])(
    'titles the page of an unknown car "Car not found"',
    (generateCarMetadata) => {
      expect(generateCarMetadata(undefined, { id: 'xc100-recharge' })).toEqual({
        title: 'Car not found',
      });
    },
  );

  it.each([generateLearnParams, generateShopParams])(
    'pre-renders a page for every car',
    (generateParams) => {
      expect(generateParams()).toEqual(shippedCars.map(({ id }) => ({ id })));
    },
  );
});
