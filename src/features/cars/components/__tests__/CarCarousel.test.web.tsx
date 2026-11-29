import { act, fireEvent, render, screen } from '@testing-library/react';

import shippedCars from '../../../../../public/api/cars.json';

import type { Car } from '../../types';
import { CarCarousel } from '../CarCarousel';

// The shipped file holds valid cars, as the shipped data test checks.
const cars = shippedCars as Car[];

/** Scrolls the row to an offset and lets React Native Web report the scroll. */
function scrollRowTo(left: number) {
  const row = screen.getByRole('list');
  fireEvent.scroll(row, { target: { scrollLeft: left } });
  // React Native Web reports the end of a scroll after 100 ms without another.
  act(() => jest.runOnlyPendingTimers());
}

beforeEach(() => {
  jest.useFakeTimers();
  // jsdom focuses a disabled button that has a tabindex, as React Native Web gives it; a browser
  // never does. The tests focus as a browser does.
  const focus = HTMLElement.prototype.focus;
  jest.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (this: HTMLElement) {
    if (!this.hasAttribute('disabled')) focus.call(this);
  });
  // jsdom has no media queries; this browser has no preference for reduced motion.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const previous = () => screen.getByRole('button', { name: 'Previous cars' });
const next = () => screen.getByRole('button', { name: 'Next cars' });

/** Presses a button that has the focus, then lets the row arrive at the stop. */
function pressAndArrive(button: HTMLElement, stop: number) {
  button.focus();
  fireEvent.click(button);
  scrollRowTo(stop);
}

describe('the previous and next buttons on the web', () => {
  it('give the focus to Previous cars when Next cars reaches the end (WCAG 2.4.3)', () => {
    render(<CarCarousel cars={cars} width={1280} />);
    // The row at the last stop but one.
    scrollRowTo(942);

    pressAndArrive(next(), 1256);

    expect(document.activeElement).toBe(previous());
  });

  it('give the focus to Next cars when Previous cars reaches the start (WCAG 2.4.3)', () => {
    render(<CarCarousel cars={cars} width={1280} />);
    // The row at the second stop.
    scrollRowTo(314);

    pressAndArrive(previous(), 0);

    expect(document.activeElement).toBe(next());
  });

  // Five cars on a desktop have two stops, so the other button is disabled until the row moves.
  it('give the focus to Previous cars in a row of two stops', () => {
    render(<CarCarousel cars={cars.slice(0, 5)} width={1280} />);

    pressAndArrive(next(), 314);

    expect(document.activeElement).toBe(previous());
  });

  it('give the focus to Next cars in a row of two stops', () => {
    render(<CarCarousel cars={cars.slice(0, 5)} width={1280} />);
    scrollRowTo(314);

    pressAndArrive(previous(), 0);

    expect(document.activeElement).toBe(next());
  });

  it('wait for the row to arrive before they hand the focus over', () => {
    const { rerender } = render(<CarCarousel cars={cars} width={1280} />);
    scrollRowTo(942);
    next().focus();
    fireEvent.click(next());

    // A render while the row is still on its way.
    rerender(<CarCarousel cars={cars} width={1280} />);
    expect(document.activeElement).toBe(next());

    scrollRowTo(1256);
    expect(document.activeElement).toBe(previous());
  });

  it('hand the focus over when the browser has already dropped it to the page', () => {
    render(<CarCarousel cars={cars} width={1280} />);
    scrollRowTo(942);
    next().focus();
    fireEvent.click(next());

    // Some browsers drop the focus of a disabled button at once.
    next().blur();
    scrollRowTo(1256);

    expect(document.activeElement).toBe(previous());
  });

  it('leave the focus where the user has moved it while the row moves', () => {
    render(<CarCarousel cars={cars} width={1280} />);
    scrollRowTo(942);
    const link = screen.getAllByRole('link')[0];
    next().focus();
    fireEvent.click(next());

    link?.focus();
    scrollRowTo(1256);

    expect(document.activeElement).toBe(link);
  });

  it('do not take the focus for a click that did not focus the button', () => {
    render(<CarCarousel cars={cars} width={1280} />);
    scrollRowTo(942);

    // A click does not focus a button in every browser.
    fireEvent.click(next());
    scrollRowTo(1256);

    expect(document.activeElement).toBe(document.body);
  });

  it('hand the focus over only for the press that reaches the end', () => {
    render(<CarCarousel cars={cars} width={1280} />);
    pressAndArrive(next(), 314);

    // The user leaves the buttons, and the row reaches its end by a swipe.
    next().blur();
    scrollRowTo(1256);

    expect(document.activeElement).toBe(document.body);
  });

  it('keep the focus where it is for a press between the ends', () => {
    render(<CarCarousel cars={cars} width={1280} />);

    pressAndArrive(next(), 314);

    expect(document.activeElement).toBe(next());
  });
});

/**
 * Makes `:focus-visible` match nothing, as a browser does after a mouse press: browsers match it
 * for the keyboard's focus only, and jsdom for every focus.
 */
function matchFocusVisibleAsAfterAMousePress() {
  const matches = Element.prototype.matches;
  jest.spyOn(Element.prototype, 'matches').mockImplementation(function (
    this: Element,
    selectors: string,
  ) {
    return selectors !== ':focus-visible' && matches.call(this, selectors);
  });
}

describe('a card that receives the focus on the web', () => {
  const link = (name: string) => screen.getByRole('link', { name });

  it('comes fully into view when the keyboard brings the focus', () => {
    render(<CarCarousel cars={cars} width={1280} />);
    const scrollTo = jest.spyOn(screen.getByRole('list'), 'scrollTo');

    // jsdom matches :focus-visible for every focus, as a browser does for the keyboard's.
    link('Learn about V90 Recharge plug-in hybrid').focus();

    // The fifth card comes whole at the second stop, the nearest one that shows all of it.
    expect(scrollTo).toHaveBeenCalledWith({ x: 314, animated: false });
  });

  it('moves the row only as far as the card needs', () => {
    render(<CarCarousel cars={cars} width={1280} />);
    // The row at the fourth stop, which shows the fourth to the seventh cars.
    scrollRowTo(942);
    const scrollTo = jest.spyOn(screen.getByRole('list'), 'scrollTo');

    link('Learn about XC60 Recharge plug-in hybrid').focus();

    expect(scrollTo).toHaveBeenCalledWith({ x: 314, animated: false });
  });

  it('stays where it is when a mouse press brings the focus', () => {
    render(<CarCarousel cars={cars} width={1280} />);
    const scrollTo = jest.spyOn(screen.getByRole('list'), 'scrollTo');
    const v90 = link('Learn about V90 Recharge plug-in hybrid');
    matchFocusVisibleAsAfterAMousePress();

    v90.focus();

    expect(scrollTo).not.toHaveBeenCalled();
  });
});
