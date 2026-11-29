import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { theme } from '@/theme';

import { hoverFeedback, isHovered, pressFeedback } from './feedback';

// Each platform presents the chips as it presents a single choice (WCAG 4.1.2): iOS and Android as
// radio buttons in a radio group, each checked or not. On the web, a radio group would promise
// moving between the choices with the arrow keys, so the chips are toggle buttons in a group, each
// pressed or not, and Tab reaches each of them.
const semantics = Platform.select({
  web: {
    group: { role: 'group' },
    chip: (chosen: boolean) => ({ role: 'button', 'aria-pressed': chosen }) as const,
  },
  default: {
    group: { role: 'radiogroup' },
    chip: (chosen: boolean) => ({ role: 'radio', 'aria-checked': chosen }) as const,
  },
} as const);

type Option<Value extends string> = { value: Value; label: string };

type Props<Value extends string> = {
  /** The name of the choice, as "Filter by body type". */
  label: string;
  /** The choices, in order, each with the label that its chip shows. */
  options: readonly Option<Value>[];
  /** The value of the chosen chip. */
  selected: Value;
  onSelect: (value: Value) => void;
  /** The place of the chips in their parent, such as a margin. */
  style?: StyleProp<ViewStyle>;
};

/**
 * A single choice among a few options, as a row of chips that wraps when the text is large or the
 * window narrow. The chosen chip is filled, so its state does not rest on colour alone (WCAG 1.4.1),
 * and every chip has the target of a control (WCAG 2.5.8).
 */
export function ChoiceChips<Value extends string>({
  label,
  options,
  selected,
  onSelect,
  style,
}: Props<Value>) {
  return (
    <View
      {...semantics.group}
      aria-label={label}
      // React Native would flatten a view that only names its children, and the group with it.
      collapsable={false}
      style={[styles.chips, style]}
    >
      {options.map((option) => {
        const chosen = option.value === selected;
        return (
          <Pressable
            key={option.value}
            {...semantics.chip(chosen)}
            onPress={() => onSelect(option.value)}
            // The chosen chip is filled, so it underlines its label under the pointer instead of
            // taking the light background of the others.
            style={(state) => [
              styles.chip,
              chosen && styles.chosenChip,
              !chosen && hoverFeedback(state),
              pressFeedback(state),
            ]}
          >
            {(state) => (
              <Text
                style={[
                  styles.label,
                  chosen && styles.chosenLabel,
                  chosen && isHovered(state) && styles.underlined,
                ]}
              >
                {option.label}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    minWidth: theme.sizes.touchTarget,
    minHeight: theme.sizes.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.text.primary,
    borderRadius: theme.sizes.touchTarget / 2,
    backgroundColor: theme.colors.background,
  },
  chosenChip: {
    backgroundColor: theme.colors.text.primary,
  },
  label: {
    ...theme.typography.link,
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  // The colours of a chip, the other way round: the same contrast.
  chosenLabel: {
    color: theme.colors.background,
  },
  underlined: {
    textDecorationLine: 'underline',
  },
});
