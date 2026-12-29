import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ItemStatusProps = {
  isMissing: boolean;
  error: string;
  onRetry: () => void;
};

/** What to show while there's no item yet: a spinner, an error, or "not found". */
export function ItemStatus({ isMissing, error, onRetry }: ItemStatusProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {error !== '' ? (
        <>
          <ThemedText type="small" themeColor="danger" style={styles.text}>
            {error}
          </ThemedText>
          <Button title="Try again" onPress={onRetry} />
        </>
      ) : isMissing ? (
        <ThemedText themeColor="textSecondary" style={styles.text}>
          This item is no longer in your closet.
        </ThemedText>
      ) : (
        <ActivityIndicator color={theme.text} />
      )}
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
