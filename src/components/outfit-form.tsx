import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { ClosetGrid } from '@/components/closet-grid';
import { TextField } from '@/components/text-field';
import { CATEGORIES, type Category } from '@/constants/clothing';
import { Spacing } from '@/constants/theme';
import type { ClothingItem } from '@/lib/clothing';
import { MAX_OUTFIT_NAME, type OutfitDraft } from '@/lib/outfits';

type OutfitFormProps = {
  value: OutfitDraft;
  onChange: (value: OutfitDraft) => void;
  /** Everything in the closet, to pick from. */
  closet: ClothingItem[];
  onRefresh: () => Promise<void>;
};

/** The name and a grid of clothes to tap, shared by the create and edit screens. */
export function OutfitForm({ value, onChange, closet, onRefresh }: OutfitFormProps) {
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const { name, itemIds } = value;

  // Only offer categories that have something in them.
  const categories = CATEGORIES.filter((category) =>
    closet.some((item) => item.category === category),
  );
  const visibleItems =
    filter === 'all' ? closet : closet.filter((item) => item.category === filter);

  function handleItem({ id }: ClothingItem) {
    const newIds = itemIds.includes(id) ? itemIds.filter((i) => i !== id) : [...itemIds, id];
    onChange({ ...value, itemIds: newIds });
  }

  return (
    <ClosetGrid
      items={visibleItems}
      onPressItem={handleItem}
      selectedIds={itemIds}
      onRefresh={onRefresh}
      header={
        <View style={styles.header}>
          <TextField
            label="Name (optional)"
            placeholder="Coffee run"
            value={name}
            onChangeText={(newName) => onChange({ ...value, name: newName })}
            maxLength={MAX_OUTFIT_NAME}
            returnKeyType="done"
          />
          <ChipGroup
            label="Clothes"
            hint={itemIds.length > 0 ? `${itemIds.length} selected` : 'Tap to add'}
            options={['all', ...categories]}
            selected={[filter]}
            onPress={setFilter}
          />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.four,
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.three,
  },
});
