import { isHiddenFromAccessibility, renderRouter, screen } from 'expo-router/testing-library';
import { StyleSheet } from 'react-native';

import type { Car } from '../../types';
import { CarCard, type CarCardLayout } from '../CarCard';

const xc90: Car = {
  id: 'xc90-recharge',
  modelName: 'XC90 Recharge',
  bodyType: 'suv',
  modelType: 'plug-in hybrid',
  imageUrl: '/images/xc90_recharge.jpg',
};
const NAME = 'XC90 Recharge plug-in hybrid';
// Text queries collapse white space by default; these keep the line break.
const EXACT = { normalizer: (text: string) => text };

function renderCard(layout: CarCardLayout = 'stacked') {
  return renderRouter({ index: () => <CarCard car={xc90} layout={layout} /> });
}

describe('CarCard', () => {
  it('shows the body type, then a heading that names the car', async () => {
    await renderCard();

    expect(screen.getByText('SUV')).toBeOnTheScreen();
    expect(screen.getByRole('heading', { name: NAME })).toBeOnTheScreen();
  });

  it('puts the name on one line in the inline layout', async () => {
    await renderCard('inline');

    expect(screen.getByText('XC90 Recharge plug-in hybrid', EXACT)).toBeOnTheScreen();
  });

  it('puts the model type on a second line in the stacked layout', async () => {
    await renderCard('stacked');

    expect(screen.getByText('XC90 Recharge\nplug-in hybrid', EXACT)).toBeOnTheScreen();
  });

  it("names the LEARN and SHOP links after the car, so each card's links differ", async () => {
    await renderCard();

    expect(screen.getByRole('button', { name: `Learn about ${NAME}` })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: `Shop ${NAME}` })).toBeOnTheScreen();
    expect(screen.getByText('Learn')).toBeOnTheScreen();
    expect(screen.getByText('Shop')).toBeOnTheScreen();
  });

  it('hides the image from screen readers, because the heading names the car', async () => {
    await renderCard();

    const image = screen.getByTestId('car-image', { includeHiddenElements: true });
    expect(isHiddenFromAccessibility(image)).toBe(true);
  });

  it('lets the links wrap instead of clipping when the text is large (WCAG 1.4.4)', async () => {
    await renderCard();

    const links = screen.getByRole('button', { name: `Learn about ${NAME}` }).parent;
    expect(StyleSheet.flatten(links?.props.style)).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
    });
  });
});
