import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type EmptyOutfitProps = {
  onAddItems: () => void;
  onDelete: () => void;
  isDeleting: boolean;
  error: string;
};

/** Asks what to do with an outfit that has nothing left in it. */
export function EmptyOutfit({ onAddItems, onDelete, isDeleting, error }: EmptyOutfitProps) {
  return (
    <View style={styles.container}>
      <ThemedText style={styles.text}>
        No items left in this outfit. Do you want to delete it?
      </ThemedText>

      {error !== '' && (
        <ThemedText
          type="small"
          themeColor="danger"
          accessibilityLiveRegion="polite"
          style={styles.text}>
          {error}
        </ThemedText>
      )}

      <Button
        title="Yes, delete outfit"
        variant="danger"
        onPress={onDelete}
        isLoading={isDeleting}
      />
      {!isDeleting && <Button title="Add items" variant="secondary" onPress={onAddItems} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  text: {
    textAlign: 'center',
  },
});
