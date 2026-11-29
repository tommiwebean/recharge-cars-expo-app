import { StyleSheet } from 'react-native';

import { ChoiceChips } from '@/components/ui/ChoiceChips';
import { theme } from '@/theme';

import { formatBodyType } from '../bodyTypes';
import { ROW_PADDING } from '../carouselLayout';
import type { BodyType } from '../types';

const ALL = 'all';

/** A chip's value: a body type, or every car. */
type Choice = BodyType | typeof ALL;

type Props = {
  /** The body types to offer, in the order of the cars. */
  bodyTypes: readonly BodyType[];
  /** The chosen body type, or none for every car. */
  selected: BodyType | undefined;
  onSelect: (bodyType: BodyType | undefined) => void;
};

/** The brief's bonus: a chip for every car and one for each body type of the cars. */
export function BodyTypeFilter({ bodyTypes, selected, onSelect }: Props) {
  const options: { value: Choice; label: string }[] = [
    { value: ALL, label: 'All' },
    ...bodyTypes.map((bodyType) => ({ value: bodyType, label: formatBodyType(bodyType) })),
  ];

  return (
    <ChoiceChips
      label="Filter by body type"
      options={options}
      selected={selected ?? ALL}
      onSelect={(value) => onSelect(value === ALL ? undefined : value)}
      style={styles.filter}
    />
  );
}

const styles = StyleSheet.create({
  filter: {
    // Lined up with the row's first card.
    paddingHorizontal: ROW_PADDING,
    marginBottom: theme.spacing.lg,
  },
});
