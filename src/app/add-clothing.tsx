import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ChipGroup } from '@/components/chip-group';
import { HeaderButton } from '@/components/header-button';
import { PhotoPicker } from '@/components/photo-picker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  CATEGORIES,
  COLOR_SWATCHES,
  FITS,
  MAX_COLORS,
  TYPES,
  type Category,
} from '@/constants/clothing';
import { Spacing } from '@/constants/theme';
import { addClothingItem, type Photo } from '@/lib/clothing';

export default function AddClothingScreen() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [type, setType] = useState<string | null>(null);
  const [fit, setFit] = useState<string | null>(null);
  const [colors, setColors] = useState<string[]>([]);

  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  function handleCategory(newCategory: Category) {
    if (newCategory === category) return;
    setCategory(newCategory);
    // The old type and fit may not exist in the new category.
    setType(null);
    setFit(null);
  }

  function handleColor(color: string) {
    setColors(colors.includes(color) ? colors.filter((c) => c !== color) : [...colors, color]);
  }

  async function handleSave() {
    if (isSaving) return;
    if (!photo) {
      setError('Add a photo first.');
      return;
    }
    if (!category) {
      setError('Choose a category.');
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      await addClothingItem(photo, { category, type, fit, colors });
      setIsSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsSaving(false);
  }

  function handleAddAnother() {
    setPhoto(null);
    setCategory(null);
    setType(null);
    setFit(null);
    setColors([]);
    setIsSaved(false);
  }

  function goToCloset() {
    router.dismissTo('/');
  }

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton
              title={isSaved ? 'Done' : 'Cancel'}
              onPress={goToCloset}
              disabled={isSaving}
            />
          ),
        }}
      />

      <SafeAreaView edges={['bottom']} style={styles.screen}>
        {isSaved ? (
          <View style={[styles.content, styles.saved]}>
            <ThemedText type="subtitle">Saved to your closet</ThemedText>
            <Button title="Add another" onPress={handleAddAnother} />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            {/* Ignore taps while saving, so the form can't change halfway through. */}
            <View style={[styles.form, isSaving && styles.locked]}>
              <PhotoPicker photo={photo} onChange={setPhoto} />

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
                  onPress={(option) => setType(option === type ? null : option)}
                />
              )}

              {category && FITS[category].length > 0 && (
                <ChipGroup
                  label="Fit"
                  hint="Optional"
                  options={FITS[category]}
                  selected={fit ? [fit] : []}
                  onPress={(option) => setFit(option === fit ? null : option)}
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

            {error !== '' && (
              <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
                {error}
              </ThemedText>
            )}

            <Button title="Save" onPress={handleSave} isLoading={isSaving} />
          </ScrollView>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    padding: Spacing.four,
    gap: Spacing.four,
  },
  saved: {
    flex: 1,
    justifyContent: 'center',
  },
  form: {
    gap: Spacing.four,
  },
  locked: {
    pointerEvents: 'none',
    opacity: 0.6,
  },
});
