import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// The design has no navigation bar on any platform: each screen brings its own heading.
export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="dark" />
    </>
  );
}
