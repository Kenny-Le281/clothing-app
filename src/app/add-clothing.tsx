import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ClothingForm, EMPTY_DRAFT } from '@/components/clothing-form';
import { HeaderButton } from '@/components/header-button';
import { PhotoPicker } from '@/components/photo-picker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { addClothingItem, type Photo } from '@/lib/clothing';

export default function AddClothingScreen() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);

  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  async function handleSave() {
    if (isSaving) return;
    if (!photo) {
      setError('Add a photo first.');
      return;
    }
    if (!draft.category) {
      setError('Choose a category.');
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      await addClothingItem(photo, { ...draft, category: draft.category });
      setIsSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsSaving(false);
  }

  function handleAddAnother() {
    setPhoto(null);
    setDraft(EMPTY_DRAFT);
    setIsSaved(false);
  }

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton
              title={isSaved ? 'Done' : 'Cancel'}
              onPress={() => router.dismissTo('/')}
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
              <ClothingForm value={draft} onChange={setDraft} />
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
