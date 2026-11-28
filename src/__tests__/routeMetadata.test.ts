import { generateMetadata } from '@/app/index';

describe('route metadata', () => {
  it('titles the home page "Recharge cars"', () => {
    expect(generateMetadata()).toEqual({ title: 'Recharge cars' });
  });
});
