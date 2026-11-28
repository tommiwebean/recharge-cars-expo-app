import type { ImageSource } from 'expo-image';

// The image addresses of the shipped data, bundled with the app, so every platform shows the cars
// without a request.
const BUNDLED_IMAGES: Record<string, number> = {
  '/images/s60_recharge.jpg': require('../../../assets/images/cars/s60_recharge.jpg'),
  '/images/s90_recharge.jpg': require('../../../assets/images/cars/s90_recharge.jpg'),
  '/images/v60_recharge.jpg': require('../../../assets/images/cars/v60_recharge.jpg'),
  '/images/v90_recharge.jpg': require('../../../assets/images/cars/v90_recharge.jpg'),
  '/images/xc40_bev.jpg': require('../../../assets/images/cars/xc40_bev.jpg'),
  '/images/xc40_recharge.jpg': require('../../../assets/images/cars/xc40_recharge.jpg'),
  '/images/xc60_recharge.jpg': require('../../../assets/images/cars/xc60_recharge.jpg'),
  '/images/xc90_recharge.jpg': require('../../../assets/images/cars/xc90_recharge.jpg'),
};

const REMOTE_IMAGE = /^https?:\/\/\S+$/i;

/**
 * The image of a car's `imageUrl`: the bundled image for an address of the shipped data, a remote
 * image for an absolute http(s) URL, and otherwise none, for which the card shows a placeholder.
 */
export function resolveCarImage(imageUrl: string): number | ImageSource | undefined {
  return BUNDLED_IMAGES[imageUrl] ?? (REMOTE_IMAGE.test(imageUrl) ? { uri: imageUrl } : undefined);
}
