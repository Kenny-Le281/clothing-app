import { StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import {
  CATEGORIES,
  COLOR_SWATCHES,
  FITS,
  MAX_COLORS,
  TYPES,
  type Category,
} from '@/constants/clothing';
import { Spacing } from '@/constants/theme';
import type { ClothingDetails } from '@/lib/clothing';

/** Details being filled in. Unlike a saved item, the category may not be chosen yet. */
export type ClothingDraft = Omit<ClothingDetails, 'category'> & { category: Category | null };

export const EMPTY_DRAFT: ClothingDraft = { category: null, type: null, fit: null, colors: [] };

type ClothingFormProps = {
  value: ClothingDraft;
  onChange: (value: ClothingDraft) => void;
};

/** The category, type, fit and color choices, shared by the add and edit screens. */
export function ClothingForm({ value, onChange }: ClothingFormProps) {
  const { category, type, fit, colors } = value;

  function handleCategory(newCategory: Category) {
    if (newCategory === category) return;
    // The old type and fit may not exist in the new category.
    onChange({ ...value, category: newCategory, type: null, fit: null });
  }

  function handleColor(color: string) {
    const newColors = colors.includes(color)
      ? colors.filter((c) => c !== color)
      : [...colors, color];
    onChange({ ...value, colors: newColors });
  }

  return (
    <View style={styles.form}>
      <ChipGroup
        label="Category"
        options={CATEGORIES}
        selected={category ? [category] : []}
        onPress={handleCategory}
      />

      {category && (
        <ChipGroup
          label="Type"
          hint="Optional"
          options={TYPES[category]}
          selected={type ? [type] : []}
          onPress={(option) => onChange({ ...value, type: option === type ? null : option })}
        />
      )}

      {category && FITS[category].length > 0 && (
        <ChipGroup
          label="Fit"
          hint="Optional"
          options={FITS[category]}
          selected={fit ? [fit] : []}
          onPress={(option) => onChange({ ...value, fit: option === fit ? null : option })}
        />
      )}

      <ChipGroup
        label="Colors"
        hint={`Optional, up to ${MAX_COLORS}. Main color first.`}
        options={Object.keys(COLOR_SWATCHES)}
        selected={colors}
        onPress={handleColor}
        max={MAX_COLORS}
        swatches={COLOR_SWATCHES}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.four,
  },
});
