import { BODY_TYPES, MODEL_TYPES, type Car } from '../types';
import { CarsLoadError } from './loadError';

/** An entry that was left out: its position in the data and why. */
type SkippedCar = { index: number; reason: string };

type EntryResult = { ok: true; car: Car } | { ok: false; reason: string };

/** Ids become route parameters (`/learn/{id}`), so they are lowercase words joined by hyphens. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isOneOf<T extends string>(options: readonly T[], value: unknown): value is T {
  return options.some((option) => option === value);
}

function parseEntry(entry: unknown): EntryResult {
  if (!isRecord(entry)) return { ok: false, reason: 'not an object' };

  const { id, modelName, bodyType, modelType, imageUrl } = entry;
  if (!isNonBlankString(id)) return { ok: false, reason: 'missing or empty id' };
  if (!SLUG.test(id)) return { ok: false, reason: `id ${JSON.stringify(id)} is not a slug` };
  if (!isNonBlankString(modelName)) return { ok: false, reason: 'missing or empty modelName' };
  if (!isOneOf(BODY_TYPES, bodyType)) {
    return { ok: false, reason: `unknown bodyType ${JSON.stringify(bodyType)}` };
  }
  if (!isOneOf(MODEL_TYPES, modelType)) {
    return { ok: false, reason: `unknown modelType ${JSON.stringify(modelType)}` };
  }
  if (!isNonBlankString(imageUrl)) return { ok: false, reason: 'missing or empty imageUrl' };

  return { ok: true, car: { id, modelName, bodyType, modelType, imageUrl } };
}

/**
 * Validates the car data. The payload is strict: anything but a list, or a non-empty list without
 * a single valid car, throws a `CarsLoadError` of kind `invalid-data`. The entries are tolerant:
 * an invalid entry or a repeated id is skipped and reported, so one bad car cannot hide the rest.
 */
export function parseCars(json: unknown): { cars: Car[]; skipped: SkippedCar[] } {
  if (!Array.isArray(json)) {
    throw new CarsLoadError('invalid-data', 'The car data is not a list');
  }

  const cars: Car[] = [];
  const skipped: SkippedCar[] = [];
  const ids = new Set<string>();

  json.forEach((entry: unknown, index) => {
    const result = parseEntry(entry);
    if (!result.ok) {
      skipped.push({ index, reason: result.reason });
    } else if (ids.has(result.car.id)) {
      skipped.push({ index, reason: `duplicate id ${JSON.stringify(result.car.id)}` });
    } else {
      ids.add(result.car.id);
      cars.push(result.car);
    }
  });

  if (json.length > 0 && cars.length === 0) {
    const reasons = skipped.map(({ index, reason }) => `#${index} ${reason}`).join('; ');
    throw new CarsLoadError(
      'invalid-data',
      `No valid car among ${json.length} entries: ${reasons}`,
    );
  }

  return { cars, skipped };
}
