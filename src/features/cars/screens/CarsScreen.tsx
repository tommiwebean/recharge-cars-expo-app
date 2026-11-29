import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DocumentTitle } from '@/components/DocumentTitle';
import { Heading } from '@/components/ui/Heading';
import { LoadError } from '@/components/ui/LoadError';
import { StatusMessage } from '@/components/ui/StatusMessage';
import { useFocusOnRecovery } from '@/components/ui/useFocusOnRecovery';
import { VisuallyHidden } from '@/components/ui/VisuallyHidden';
import { theme } from '@/theme';

import { CARS_TITLE } from '../carPages';
import { CarBrowser } from '../components/CarBrowser';
import { CarsSkeleton } from '../components/CarsSkeleton';
import { useCars } from '../hooks/useCars';
import { loadErrorHint } from '../loadErrorHint';

/**
 * The car list, the home page: the cars in a carousel, with a skeleton while they load, an error
 * that explains itself and recovers, and a message when there are none. The design shows no
 * heading, so its heading is for assistive technology only; it takes the focus when a retry brings
 * the cars (WCAG 2.4.3).
 */
type Props = {
  /** The `bodyType` search parameter: an array when the address gives it more than once. */
  bodyType: string | string[] | undefined;
};

export function CarsScreen({ bodyType }: Props) {
  const cars = useCars();
  const heading = useFocusOnRecovery(cars.status);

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
        {/* Only once the cars have loaded, because it reads the width (the hydration rule). */}
        {cars.status === 'success' && cars.cars.length > 0 && (
          <CarBrowser
            cars={cars.cars}
            bodyType={bodyType}
            // A choice replaces the parameter rather than adding a page to the history.
            onChooseBodyType={(next) => router.setParams({ bodyType: next })}
          />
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
});
