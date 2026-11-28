import { formatCarName } from '../carNames';
import { carPageHref, carPageTitle } from '../carPages';
import type { Car } from '../types';

const xc40PureElectric: Car = {
  id: 'xc40-bev',
  modelName: 'XC40 Recharge',
  bodyType: 'suv',
  modelType: 'pure electric',
  imageUrl: '/images/xc40_bev.jpg',
};
const xc40PlugInHybrid: Car = {
  ...xc40PureElectric,
  id: 'xc40-recharge',
  modelType: 'plug-in hybrid',
  imageUrl: '/images/xc40_recharge.jpg',
};

describe('formatCarName', () => {
  it('names a car by its model name and model type', () => {
    expect(formatCarName(xc40PureElectric)).toBe('XC40 Recharge pure electric');
  });
});

describe('carPageTitle', () => {
  it.each([
    ['learn', 'Learn about XC40 Recharge pure electric'],
    ['shop', 'Shop XC40 Recharge pure electric'],
  ] as const)('titles the %s page of a car', (intent, title) => {
    expect(carPageTitle(intent, xc40PureElectric)).toBe(title);
  });

  it('tells the two XC40 Recharge cars apart', () => {
    expect(carPageTitle('learn', xc40PureElectric)).not.toBe(
      carPageTitle('learn', xc40PlugInHybrid),
    );
  });
});

describe('carPageHref', () => {
  it.each([
    ['learn', '/learn/[id]'],
    ['shop', '/shop/[id]'],
  ] as const)('addresses the %s page of a car by its id', (intent, pathname) => {
    expect(carPageHref(intent, 'xc40-bev')).toEqual({ pathname, params: { id: 'xc40-bev' } });
  });
});
