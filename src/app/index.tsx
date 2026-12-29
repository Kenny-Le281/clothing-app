import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ClosetGrid } from '@/components/closet-grid';
import { HeaderButton } from '@/components/header-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useCloset } from '@/hooks/use-closet';
import { useTheme } from '@/hooks/use-theme';
import { signOut } from '@/lib/auth';

export default function ClosetScreen() {
  const theme = useTheme();
  const { items, error: closetError, refresh } = useCloset();
  const [signOutError, setSignOutError] = useState('');
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setSignOutError('');
    setIsSigningOut(true);
    try {
      await signOut();
    } catch (e) {
      setSignOutError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsSigningOut(false);
  }

  const error = signOutError || closetError;
  const errorMessage = error ? (
    <ThemedText
      type="small"
      themeColor="danger"
      accessibilityLiveRegion="polite"
      style={styles.error}>
      {error}
    </ThemedText>
  ) : null;

  function renderCloset() {
    if (items === null) {
      return (
        <View style={styles.message}>
          {errorMessage ?? <ActivityIndicator color={theme.text} />}
          {closetError !== '' && <Button title="Try again" onPress={refresh} />}
        </View>
      );
    }

    if (items.length === 0) {
      return (
        <View style={styles.message}>
          {errorMessage}
          <ThemedText type="subtitle" style={styles.centered}>
            Your closet is empty
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.centered}>
            Add a photo of something you own to get started.
          </ThemedText>
        </View>
      );
    }

    return <ClosetGrid items={items} onRefresh={refresh} header={errorMessage} />;
  }

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton title="Sign out" onPress={handleSignOut} disabled={isSigningOut} />
          ),
        }}
      />

      <SafeAreaView edges={['bottom']} style={styles.screen}>
        <View style={styles.screen}>{renderCloset()}</View>

        <View style={styles.footer}>
          <Button title="Add clothing" onPress={() => router.push('/add-clothing')} />
        </View>
      </SafeAreaView>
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
