import { StyleSheet, Text, View } from 'react-native';

import { ChevronLink } from '@/components/ui/ChevronLink';
import { Heading } from '@/components/ui/Heading';
import { theme } from '@/theme';

import { formatBodyType } from '../bodyTypes';
import { formatCarName } from '../carNames';
import { carPageHref } from '../carPages';
import type { Car } from '../types';
import { CarImage } from './CarImage';

/**
 * How a card sets the car's name: on one line, as in the design's desktop view, or with the model
 * type on a second line, as on phones.
 */
export type CarCardLayout = 'inline' | 'stacked';

type Props = { car: Car; layout: CarCardLayout };

/**
 * A car in the design's card: its body type, a heading with its name, its image, and LEARN and
 * SHOP links. The links name the car, so a screen reader can tell every card's links apart
 * (WCAG 2.4.4).
 */
export function CarCard({ car, layout }: Props) {
  const name = formatCarName(car);

  return (
    <View style={styles.card}>
      <Text style={styles.bodyType}>{formatBodyType(car.bodyType)}</Text>
      <Heading level={2} style={styles.title}>
        {car.modelName}
        {layout === 'inline' ? ' ' : '\n'}
        <Text style={styles.modelType}>{car.modelType}</Text>
      </Heading>
      <View style={styles.image}>
        <CarImage imageUrl={car.imageUrl} />
      </View>
      <View style={styles.links}>
        <ChevronLink
          href={carPageHref('learn', car.id)}
          label="Learn"
          description={`about ${name}`}
        />
        <ChevronLink href={carPageHref('shop', car.id)} label="Shop" description={name} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: theme.spacing.xs,
  },
  bodyType: {
    ...theme.typography.eyebrow,
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
  },
  title: {
    ...theme.typography.title,
    color: theme.colors.text.primary,
  },
  modelType: {
    fontWeight: '400',
    color: theme.colors.text.secondary,
  },
  image: {
    marginTop: theme.spacing.sm,
  },
  // The links wrap onto a second line rather than clip when the text is large (WCAG 1.4.4).
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: theme.spacing.lg,
    marginTop: theme.spacing.sm,
  },
});
