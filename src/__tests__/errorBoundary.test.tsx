import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Text } from 'react-native';

import * as rootLayout from '@/app/_layout';
import { logError } from '@/lib/logError';

jest.mock('@/lib/logError');
jest.mock('@/components/ui/announce');

const failure = new Error('The screen failed to render');
let broken = true;

function FlakyScreen() {
  if (broken) throw failure;
  return <Text>The screen rendered</Text>;
}

// The app's root layout, with its error boundary, around a screen that fails to render. A folder
// context would also read +html.tsx, which is not a route.
function openApp() {
  return renderRouter({ _layout: rootLayout, index: FlakyScreen });
}

beforeEach(() => {
  broken = true;
  jest.clearAllMocks();
  // React also reports each error that a boundary catches on the console.
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('the root error boundary', () => {
  it('shows "Something went wrong" with Try again when a screen fails to render', async () => {
    await openApp();

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });

  it('logs the error once', async () => {
    await openApp();

    expect(logError).toHaveBeenCalledTimes(1);
    expect(logError).toHaveBeenCalledWith('screen', failure);
  });

  it('renders the screen again when Try again is pressed', async () => {
    await openApp();
    broken = false;

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('The screen rendered')).toBeOnTheScreen();
  });
});
