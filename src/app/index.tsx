import { useLocalSearchParams } from 'expo-router';
import type { GenerateMetadataFunction } from 'expo-router/server';

import { CARS_TITLE } from '@/features/cars/carPages';
import { CarsScreen } from '@/features/cars/screens/CarsScreen';

/** The document title in the pre-rendered HTML; the screen keeps it right in the browser. */
export const generateMetadata = (() => ({ title: CARS_TITLE })) satisfies GenerateMetadataFunction;

export default function HomeRoute() {
  const { bodyType } = useLocalSearchParams<{ bodyType?: string | string[] }>();

  return <CarsScreen bodyType={bodyType} />;
}
