import { render, screen } from '@testing-library/react-native';

import { PaginationDots } from '../PaginationDots';

const pages = ['Red car', 'Blue car', 'Green car'];

describe('PaginationDots on Android', () => {
  it('makes the dots tabs in a tab list, with the tab of the page in view selected', async () => {
    await render(
      <PaginationDots label="Choose cars" pages={pages} activeIndex={1} onSelect={jest.fn()} />,
    );

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    // TalkBack does not focus the tab list itself, so the role queries leave it out.
    expect(tabs[0]?.parent).toHaveProp('role', 'tablist');
    // React Native's renderer flattens a view without collapsable={false}, and its role with it.
    expect(tabs[0]?.parent).toHaveProp('collapsable', false);
    expect(screen.getByRole('tab', { name: 'Blue car, 2 of 3' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Red car, 1 of 3' })).not.toBeSelected();
  });
});
