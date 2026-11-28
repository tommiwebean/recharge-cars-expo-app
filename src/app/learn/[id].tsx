import { useLocalSearchParams } from 'expo-router';
import type { GenerateMetadataFunction } from 'expo-router/server';

import { carPageMetadata, carRouteParams } from '@/features/cars/carRoutes';
import { CarPage } from '@/features/cars/screens/CarPage';

/** A pre-rendered page for every car; the web export fails on invalid car data. */
export const generateStaticParams = carRouteParams;

/** The pre-rendered document title; the page keeps it right in the browser. */
export const generateMetadata = ((_request, params) =>
  carPageMetadata('learn', params.id)) satisfies GenerateMetadataFunction;

export default function LearnRoute() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();

  return <CarPage intent="learn" id={id} />;
}
