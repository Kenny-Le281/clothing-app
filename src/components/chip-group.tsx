import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ChipGroupProps<T extends string> = {
  label: string;
  hint?: string;
  options: readonly T[];
  selected: readonly T[];
  onPress: (option: T) => void;
  /** Stop more options being picked once this many are selected. */
  max?: number;
  /** A color dot to show next to each option. */
  swatches?: Record<string, string>;
};

/** A labeled row of tappable choices. */
export function ChipGroup<T extends string>({
  label,
  hint,
  options,
  selected,
  onPress,
  max,
  swatches,
}: ChipGroupProps<T>) {
  const theme = useTheme();
  const isFull = max !== undefined && selected.length >= max;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <ThemedText type="smallBold">{label}</ThemedText>
        {hint && (
          <ThemedText type="small" themeColor="textSecondary">
            {hint}
          </ThemedText>
        )}
      </View>

      <View style={styles.chips}>
        {options.map((option) => {
          const isSelected = selected.includes(option);
          const isDisabled = isFull && !isSelected;

          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityLabel={option}
              accessibilityState={{ selected: isSelected, disabled: isDisabled }}
              aria-pressed={isSelected}
              disabled={isDisabled}
              onPress={() => onPress(option)}
              style={[
                styles.chip,
                { backgroundColor: isSelected ? theme.text : theme.backgroundElement },
                isDisabled && styles.disabled,
              ]}>
              {swatches && (
                <View
                  style={[
                    styles.swatch,
                    { backgroundColor: swatches[option], borderColor: theme.textSecondary },
                  ]}
                />
              )}
              <ThemedText
                type="small"
                themeColor={isSelected ? 'background' : 'text'}
                style={styles.chipText}>
                {option}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  labelRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    borderRadius: 22,
  },
  chipText: {
    textTransform: 'capitalize',
  },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  disabled: {
    opacity: 0.35,
  },
});
