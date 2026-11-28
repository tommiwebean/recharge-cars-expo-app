import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { DocumentTitle } from '@/components/DocumentTitle';
import { Heading } from '@/components/ui/Heading';
import { LoadError } from '@/components/ui/LoadError';
import { TextLink } from '@/components/ui/TextLink';
import { TextScreen } from '@/components/ui/TextScreen';
import { useFocusOnRecovery } from '@/components/ui/useFocusOnRecovery';
import { theme } from '@/theme';

import { formatCarName } from '../carNames';
import {
  CAR_LOAD_ERROR_TITLE,
  CAR_NOT_FOUND_TITLE,
  carPageTitle,
  type CarPageIntent,
} from '../carPages';
import { useCars } from '../hooks/useCars';
import { loadErrorHint } from '../loadErrorHint';

type Props = {
  intent: CarPageIntent;
  /** The `id` route parameter: an array when the address gives it more than once. */
  id: string | string[] | undefined;
};

const PLACEHOLDERS: Record<CarPageIntent, (carName: string) => string> = {
  learn: (carName) => `Everything about the ${carName} will be here.`,
  shop: (carName) => `You will be able to buy the ${carName} here.`,
};

/**
 * The learn or shop page of a car. The brief asks only for the links, so the pages are
 * placeholders, but each state of the shared cars query has a title and a heading: the car, a car
 * that the data does not have, or a load error with Try again.
 */
export function CarPage({ intent, id }: Props) {
  const cars = useCars();
  const heading = useFocusOnRecovery(cars.status);

  if (cars.status === 'loading') {
    // The pre-rendered page is this state: its title comes from the route's generateMetadata.
    return (
      <TextScreen>
        <ActivityIndicator
          accessible
          role="progressbar"
          aria-label="Loading the car"
          size="large"
          color={theme.colors.text.primary}
        />
      </TextScreen>
    );
  }

  if (cars.status === 'error') {
    return (
      <TextScreen>
        <DocumentTitle title={CAR_LOAD_ERROR_TITLE} />
        <LoadError
          headingLevel={1}
          message={CAR_LOAD_ERROR_TITLE}
          hint={loadErrorHint(cars.kind)}
          retrying={cars.retrying}
          onRetry={cars.retry}
        />
        <TextLink href="/">Back to all cars</TextLink>
      </TextScreen>
    );
  }

  const car = typeof id === 'string' ? cars.cars.find((entry) => entry.id === id) : undefined;
  const title = car === undefined ? CAR_NOT_FOUND_TITLE : carPageTitle(intent, car);

  return (
    <TextScreen>
      <DocumentTitle title={title} />
      <Heading level={1} ref={heading} style={styles.heading}>
        {title}
      </Heading>
      <Text style={styles.body}>
        {car === undefined
          ? 'The address does not match any car.'
          : PLACEHOLDERS[intent](formatCarName(car))}
      </Text>
      <TextLink href="/">Back to all cars</TextLink>
    </TextScreen>
  );
}

const styles = StyleSheet.create({
  heading: { ...theme.typography.heading, color: theme.colors.text.primary },
  body: { ...theme.typography.body, color: theme.colors.text.primary },
});
