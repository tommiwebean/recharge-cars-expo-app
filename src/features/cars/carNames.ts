import type { Car } from './types';

/** A car's full name, such as "XC40 Recharge pure electric": two cars share a model name. */
export function formatCarName({ modelName, modelType }: Car): string {
  return `${modelName} ${modelType}`;
}
