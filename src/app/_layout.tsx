import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { createQueryClient } from '@/config/queryClient';
import { theme } from '@/theme';

// A screen that fails to render shows an explanation and Try again, not a crash or a blank page.
export { ErrorScreen as ErrorBoundary } from '@/components/ErrorScreen';

// A deep-linked car page opens on top of the car list, so the way back leads to the list.
export const unstable_settings = { anchor: 'index' };

// The design has no navigation bar on any platform: each screen brings its own heading.
export default function RootLayout() {
  // One client per app instance, so the static render of one page never shares a cache with
  // another.
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <Stack
        screenOptions={{
          headerShown: false,
          // React Navigation paints screens light grey (#f2f2f2), against which the secondary text
          // falls below 4.5:1; every screen sits on the theme's background instead.
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      />
      <StatusBar style="dark" />
    </QueryClientProvider>
  );
}
