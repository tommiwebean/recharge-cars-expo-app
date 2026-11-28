export const BODY_TYPES = ['suv', 'estate', 'sedan'] as const;
export type BodyType = (typeof BODY_TYPES)[number];

export const MODEL_TYPES = ['plug-in hybrid', 'pure electric'] as const;
type ModelType = (typeof MODEL_TYPES)[number];

/** A car as the app uses it, after validation. */
export type Car = {
  id: string;
  modelName: string;
  bodyType: BodyType;
  modelType: ModelType;
  imageUrl: string;
};
