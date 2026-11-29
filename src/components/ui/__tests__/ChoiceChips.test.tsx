import { fireEvent, render, screen } from '@testing-library/react-native';

import { theme } from '@/theme';

import { ChoiceChips } from '../ChoiceChips';

const options = [
  { value: 'all', label: 'All' },
  { value: 'red', label: 'Red' },
  { value: 'blue', label: 'Blue' },
] as const;

describe('ChoiceChips', () => {
  it('is a named radio group, with the chosen chip checked', async () => {
    await render(
      <ChoiceChips label="Colour" options={options} selected="red" onSelect={jest.fn()} />,
    );

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(radios[0]).toHaveAccessibleName('All');
    expect(radios[2]).toHaveAccessibleName('Blue');
    expect(screen.getByRole('radio', { name: 'Red' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'All' })).not.toBeChecked();
    // A screen reader does not focus the group itself, so the role queries leave it out.
    expect(radios[0]?.parent).toHaveProp('role', 'radiogroup');
    expect(radios[0]?.parent).toHaveProp('aria-label', 'Colour');
    // React Native's renderer flattens a view without collapsable={false}, and its role with it.
    expect(radios[0]?.parent).toHaveProp('collapsable', false);
  });

  it('fills the chosen chip, so its state does not rest on colour alone (WCAG 1.4.1)', async () => {
    await render(
      <ChoiceChips label="Colour" options={options} selected="red" onSelect={jest.fn()} />,
    );

    expect(screen.getByRole('radio', { name: 'Red' })).toHaveStyle({
      backgroundColor: theme.colors.text.primary,
    });
    expect(screen.getByRole('radio', { name: 'All' })).toHaveStyle({
      backgroundColor: theme.colors.background,
    });
  });

  it('chooses the value of a pressed chip', async () => {
    const onSelect = jest.fn();
    await render(
      <ChoiceChips label="Colour" options={options} selected="all" onSelect={onSelect} />,
    );

    await fireEvent.press(screen.getByRole('radio', { name: 'Blue' }));

    expect(onSelect).toHaveBeenCalledWith('blue');
  });
});
