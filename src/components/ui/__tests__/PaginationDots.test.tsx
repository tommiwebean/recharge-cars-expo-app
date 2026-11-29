import { fireEvent, render, screen } from '@testing-library/react-native';

import { theme } from '@/theme';

import { PaginationDots } from '../PaginationDots';

const pages = ['Red car', 'Blue car', 'Green car'];

describe('PaginationDots', () => {
  it('names each dot after its page and its place among the dots', async () => {
    await render(
      <PaginationDots label="Choose cars" pages={pages} activeIndex={0} onSelect={jest.fn()} />,
    );

    const dots = screen.getAllByRole('button');
    expect(dots).toHaveLength(3);
    expect(dots[0]).toHaveAccessibleName('Red car, 1 of 3');
    expect(dots[1]).toHaveAccessibleName('Blue car, 2 of 3');
    expect(dots[2]).toHaveAccessibleName('Green car, 3 of 3');
  });

  // React Native gives the tab role no trait on iOS, so VoiceOver would not say that a dot can be
  // pressed.
  it('makes each dot a button on iOS, selected for the page in view', async () => {
    await render(
      <PaginationDots label="Choose cars" pages={pages} activeIndex={1} onSelect={jest.fn()} />,
    );

    expect(screen.getByRole('button', { name: 'Blue car, 2 of 3' })).toBeSelected();
    expect(screen.getByRole('button', { name: 'Red car, 1 of 3' })).not.toBeSelected();
  });

  it('draws the dot of the page in view larger and darker than the others (WCAG 1.4.1)', async () => {
    await render(
      <PaginationDots label="Choose cars" pages={pages} activeIndex={1} onSelect={jest.fn()} />,
    );

    const drawing = (name: string) => screen.getByRole('button', { name }).children[0];
    expect(drawing('Blue car, 2 of 3')).toHaveStyle({
      width: theme.sizes.dotActive,
      backgroundColor: theme.colors.indicator.dotActive,
    });
    expect(drawing('Red car, 1 of 3')).toHaveStyle({
      width: theme.sizes.dotInactive,
      backgroundColor: theme.colors.indicator.dotInactive,
    });
  });

  it('brings the page of a pressed dot into view', async () => {
    const onSelect = jest.fn();
    await render(
      <PaginationDots label="Choose cars" pages={pages} activeIndex={0} onSelect={onSelect} />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Green car, 3 of 3' }));

    expect(onSelect).toHaveBeenCalledWith(2);
  });
});
