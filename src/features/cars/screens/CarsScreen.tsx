import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DocumentTitle } from '@/components/DocumentTitle';
import { Heading } from '@/components/ui/Heading';
import { LoadError } from '@/components/ui/LoadError';
import { StatusMessage } from '@/components/ui/StatusMessage';
import { useFocusOnRecovery } from '@/components/ui/useFocusOnRecovery';
import { VisuallyHidden } from '@/components/ui/VisuallyHidden';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { theme } from '@/theme';

import { CARS_TITLE } from '../carPages';
import { CarCard } from '../components/CarCard';
import { CarsSkeleton } from '../components/CarsSkeleton';
import { useCars } from '../hooks/useCars';
import { loadErrorHint } from '../loadErrorHint';

/**
 * The car list, the home page: the cars in a horizontal row, with a skeleton while they load, an
 * error that explains itself and recovers, and a message when there are none. The design shows no
 * heading, so its heading is for assistive technology only; it takes the focus when a retry brings
 * the cars (WCAG 2.4.3).
 */
export function CarsScreen() {
  const cars = useCars();
  const heading = useFocusOnRecovery(cars.status);
  // Read in every state, but used only once the cars have loaded (the hydration rule).
  const breakpoint = useBreakpoint();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView role="main" contentContainerStyle={styles.page}>
        <DocumentTitle title={CARS_TITLE} />
        <VisuallyHidden>
          <Heading level={1} ref={heading}>
            {CARS_TITLE}
          </Heading>
        </VisuallyHidden>
        {cars.status === 'loading' && <CarsSkeleton />}
        {cars.status === 'error' && (
          <View style={styles.message}>
            <LoadError
              message="The cars could not be loaded"
              hint={loadErrorHint(cars.kind)}
              retrying={cars.retrying}
              onRetry={cars.retry}
            />
          </View>
        )}
        {/* In every state, so that a browser announces the message when it arrives. */}
        <View style={styles.message}>
          <StatusMessage
            message={
              cars.status === 'success' && cars.cars.length === 0
                ? 'There are no cars to show.'
                : undefined
            }
          />
        </View>
        {cars.status === 'success' && cars.cars.length > 0 && (
          <ScrollView horizontal contentContainerStyle={styles.row}>
            {cars.cars.map((car) => (
              <View key={car.id} style={styles.card}>
                <CarCard car={car} layout={breakpoint === 'lg' ? 'inline' : 'stacked'} />
              </View>
            ))}
          </ScrollView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  page: {
    paddingVertical: theme.spacing.xl,
  },
  message: {
    paddingHorizontal: theme.spacing.lg,
    maxWidth: theme.sizes.readableWidth,
  },
  row: {
    gap: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
  },
  card: {
    width: theme.sizes.cardWidth,
  },
});
