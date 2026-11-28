import { render, screen } from '@testing-library/react';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TextScreen } from '../TextScreen';

/** The safe area that Expo Router provides on the web: no insets until the page has measured. */
const WEB_METRICS = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

describe('TextScreen on the web', () => {
  it('is the main landmark of the page and holds its content', () => {
    render(
      <SafeAreaProvider initialMetrics={WEB_METRICS}>
        <TextScreen>
          <Text>Car not found</Text>
        </TextScreen>
      </SafeAreaProvider>,
    );

    const main = screen.getByRole('main');
    expect(main.tagName).toBe('MAIN');
    expect(main.textContent).toBe('Car not found');
  });
});
