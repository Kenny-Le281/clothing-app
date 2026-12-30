import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { OutfitCard } from '@/components/outfit-card';
import { PhotoGrid } from '@/components/photo-grid';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useOutfits } from '@/hooks/use-outfits';
import { useTheme } from '@/hooks/use-theme';

export default function OutfitsScreen() {
  const theme = useTheme();
  const { outfits, error, refresh } = useOutfits();

  const errorMessage = error ? (
    <ThemedText
      type="small"
      themeColor="danger"
      accessibilityLiveRegion="polite"
      style={styles.error}>
      {error}
    </ThemedText>
  ) : null;

  function renderOutfits() {
    if (outfits === null) {
      return (
        <View style={styles.message}>
          {errorMessage ?? <ActivityIndicator color={theme.text} />}
          {error !== '' && <Button title="Try again" onPress={refresh} />}
        </View>
      );
    }

    if (outfits.length === 0) {
      return (
        <View style={styles.message}>
          {errorMessage}
          <ThemedText type="subtitle" style={styles.centered}>
            No outfits yet
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.centered}>
            Put some of your clothes together to make your first one.
          </ThemedText>
        </View>
      );
    }

    return (
      <PhotoGrid
        data={outfits}
        renderTile={(outfit) => (
          <OutfitCard
            outfit={outfit}
            onPress={() => router.push({ pathname: '/outfit/[id]', params: { id: outfit.id } })}
          />
        )}
        onRefresh={refresh}
        header={errorMessage}
      />
    );
  }

  return (
    <ThemedView style={styles.screen}>
      <View style={styles.screen}>{renderOutfits()}</View>

      <View style={styles.footer}>
        <Button title="Create outfit" onPress={() => router.push('/create-outfit')} />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  message: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  centered: {
    textAlign: 'center',
  },
  error: {
    textAlign: 'center',
    padding: Spacing.two,
  },
  footer: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
});
