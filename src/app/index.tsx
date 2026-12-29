import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { HeaderButton } from '@/components/header-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { signOut } from '@/lib/auth';

export default function ClosetScreen() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignOut() {
    setError('');
    setIsLoading(true);
    try {
      await signOut();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsLoading(false);
  }

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton title="Sign out" onPress={handleSignOut} disabled={isLoading} />
          ),
        }}
      />

      {error !== '' && (
        <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      )}

      <ThemedText themeColor="textSecondary">Your closet will show up here.</ThemedText>

      <View style={styles.action}>
        <Button title="Add clothing" onPress={() => router.push('/add-clothing')} />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  action: {
    width: '100%',
    maxWidth: 440,
  },
});
