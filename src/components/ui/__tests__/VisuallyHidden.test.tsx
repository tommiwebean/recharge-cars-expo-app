import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { Heading } from '../Heading';
import { VisuallyHidden } from '../VisuallyHidden';

async function renderHiddenHeading() {
  await render(
    <VisuallyHidden>
      <Heading level={1}>Recharge cars</Heading>
    </VisuallyHidden>,
  );
}

describe('VisuallyHidden', () => {
  it('keeps its content in the accessibility tree', async () => {
    await renderHiddenHeading();

    expect(screen.getByRole('heading', { name: 'Recharge cars' })).toBeOnTheScreen();
  });

  it('clips its content to a single point instead of making it transparent', async () => {
    await renderHiddenHeading();

    expect(StyleSheet.flatten(screen.root?.props.style)).toEqual({
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
    });
  });
});
