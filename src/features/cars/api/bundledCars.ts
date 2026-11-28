// The file the web app fetches from /api/cars.json, bundled for the iOS and Android apps. It is
// returned unparsed: validation happens when the cars are requested, not when this module loads,
// so invalid data becomes a load error the app can show instead of a crash at startup.
import carsJson from '../../../../public/api/cars.json';

export function getBundledCarsJson(): unknown {
  return carsJson;
}
