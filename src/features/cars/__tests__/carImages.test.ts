import shippedCars from '../../../../public/api/cars.json';
import { resolveCarImage } from '../carImages';

describe('resolveCarImage', () => {
  it('picks the image bundled with the app for an image address of the shipped data', () => {
    expect(resolveCarImage('/images/xc90_recharge.jpg')).toBe(
      require('../../../../assets/images/cars/xc90_recharge.jpg'),
    );
  });

  it('has a bundled image for every shipped car', () => {
    const bundled = shippedCars.map(({ imageUrl }) => resolveCarImage(imageUrl));

    expect(bundled.every((source) => source !== undefined && !('uri' in Object(source)))).toBe(
      true,
    );
  });

  it.each(['https://example.com/cars/ex30.jpg', 'http://example.com/ex30.jpg'])(
    'loads %s from the network',
    (url) => {
      expect(resolveCarImage(url)).toEqual({ uri: url });
    },
  );

  it.each([
    '/images/ex30.jpg',
    'images/xc90_recharge.jpg',
    'ftp://example.com/ex30.jpg',
    'javascript:alert(1)',
    '',
  ])('has no image for "%s", so the card shows a placeholder', (url) => {
    expect(resolveCarImage(url)).toBeUndefined();
  });
});
