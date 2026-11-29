import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

import shippedCars from '../../../../../public/api/cars.json';

import type { Car } from '../../types';
import { CarBrowser } from '../CarBrowser';

// The shipped file holds valid cars, as the shipped data test checks.
const cars = shippedCars as Car[];

/** The browser with its body type in state, where the car list keeps it in the address. */
function Browser() {
  const [bodyType, setBodyType] = useState<string>();
  return <CarBrowser cars={cars} bodyType={bodyType} onChooseBodyType={setBodyType} />;
}

beforeEach(() => {
  // jsdom has no media queries; this browser has no preference for reduced motion.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  });
});

describe('the body type filter on the web', () => {
  it('presses the chosen chip and says what it shows in a status region there from the start', () => {
    render(<Browser />);
    const region = screen.getByRole('status');
    expect(region.textContent).toBe('');

    fireEvent.click(screen.getByRole('button', { name: 'Sedan' }));

    expect(screen.getByRole('button', { name: 'Sedan' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'All' }).getAttribute('aria-pressed')).toBe('false');
    expect(region.textContent).toBe('Showing 2 Sedan cars');
  });
});
