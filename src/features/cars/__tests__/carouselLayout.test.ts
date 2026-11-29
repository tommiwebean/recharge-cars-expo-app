import { carouselLayout, nearestStopIndex, stopShowingCard } from '../carouselLayout';

// A phone, a tablet and a desktop window, in points.
const PHONE = 390;
const TABLET = 768;
const DESKTOP = 1280;

describe('carouselLayout', () => {
  it.each([
    ['a phone', PHONE, { cardWidth: 290, gap: 16 }],
    ['a tablet', TABLET, { cardWidth: 290, gap: 16 }],
    ['the narrowest desktop', 1024, { cardWidth: 226, gap: 24 }],
    ['a desktop', DESKTOP, { cardWidth: 290, gap: 24 }],
    ['a wide desktop', 1440, { cardWidth: 330, gap: 24 }],
  ])('sizes the cards for %s', (_window, width, sizes) => {
    expect(carouselLayout(width, 8)).toMatchObject({ ...sizes, padding: 24 });
  });

  it('fits four cards across a desktop window', () => {
    const { cardWidth, gap, padding } = carouselLayout(DESKTOP, 8);

    expect(2 * padding + 4 * cardWidth + 3 * gap).toBe(DESKTOP);
  });

  it('rounds the desktop cards down to whole points, so that four always fit', () => {
    // A window's width in points can have a fraction, as it often does on Android.
    expect(carouselLayout(1366.4, 4)).toMatchObject({ cardWidth: 311, scrolls: false });
  });

  it('lets the next card peek in on a phone', () => {
    const { cardWidth, gap, padding } = carouselLayout(PHONE, 8);

    expect(padding + cardWidth + gap).toBeLessThan(PHONE);
  });

  it.each([
    ['a phone', PHONE, [0, 306, 612, 918, 1224, 1530, 1836, 2090]],
    ['a tablet', TABLET, [0, 306, 612, 918, 1224, 1530, 1712]],
    ['a desktop', DESKTOP, [0, 314, 628, 942, 1256]],
  ])('stops at each card on %s, the last at the end of the row', (_window, width, stops) => {
    expect(carouselLayout(width, 8).stops).toEqual(stops);
  });

  it('can always reach the last card, whose start lies past the end of the scroll', () => {
    const layout = carouselLayout(PHONE, 8);
    const lastCardEnd = layout.padding + 8 * layout.cardWidth + 7 * layout.gap;

    expect(layout.stops.at(-1)).toBe(lastCardEnd + layout.padding - PHONE);
  });

  it('stops once per card in a window narrower than a card and its padding', () => {
    // At 300 points the last card starts at 2142, short of the row's end at 2180. The end is no
    // stop of its own: each stop has a card for its pagination dot to name.
    const { stops } = carouselLayout(300, 8);

    expect(stops).toHaveLength(8);
    expect(stops.at(-1)).toBe(2142);
  });

  it.each([
    ['cars that all fit', DESKTOP, 3],
    ['four cars across a desktop', DESKTOP, 4],
    ['no cars', PHONE, 0],
    ['a window not yet measured', 0, 8],
  ])('does not scroll for %s, with one stop', (_case, width, cars) => {
    expect(carouselLayout(width, cars)).toMatchObject({ stops: [0], scrolls: false });
  });

  it.each([
    ['a phone', PHONE, 8],
    ['a desktop with a fifth car', DESKTOP, 5],
  ])('scrolls on %s', (_window, width, cars) => {
    expect(carouselLayout(width, cars).scrolls).toBe(true);
  });
});

describe('nearestStopIndex', () => {
  const { stops } = carouselLayout(PHONE, 8);

  it.each([
    [0, 0],
    [152, 0],
    [154, 1],
    [306, 1],
    [2000, 7],
    [3000, 7],
    [-40, 0],
  ])('rounds the offset %i to stop %i', (offset, index) => {
    expect(nearestStopIndex(stops, offset)).toBe(index);
  });
});

describe('stopShowingCard', () => {
  it('scrolls a card that peeks in on a phone to its own stop', () => {
    expect(stopShowingCard(carouselLayout(PHONE, 8), 1, 0)).toBe(306);
  });

  it('moves a desktop row as little as it can to show a card beyond its edge', () => {
    expect(stopShowingCard(carouselLayout(DESKTOP, 8), 4, 0)).toBe(314);
  });

  it('scrolls back to the start for the first card', () => {
    expect(stopShowingCard(carouselLayout(DESKTOP, 8), 0, 1256)).toBe(0);
  });

  it('stays put when the card is already fully visible', () => {
    expect(stopShowingCard(carouselLayout(DESKTOP, 8), 2, 314)).toBe(314);
  });

  it('stops where the card starts when the window is too narrow to show all of it', () => {
    const layout = carouselLayout(300, 8);

    expect(stopShowingCard(layout, 1, 0)).toBe(306);
    expect(stopShowingCard(layout, 7, 0)).toBe(2142);
  });

  it('stays at the start in a window not yet measured', () => {
    expect(stopShowingCard(carouselLayout(0, 8), 3, 0)).toBe(0);
  });
});
