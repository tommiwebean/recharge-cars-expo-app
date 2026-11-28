import type { BodyType } from './types';

const LABELS: Record<BodyType, string> = { suv: 'SUV', estate: 'Estate', sedan: 'Sedan' };

/** The label of a body type, the one place the filter and the cards take it from. */
export function formatBodyType(bodyType: BodyType): string {
  return LABELS[bodyType];
}
