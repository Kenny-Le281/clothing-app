import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { useSession } from '@/hooks/use-session';

// Keeps the closet underneath, so there's a way back when the app opens on another screen.
export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { session, isLoading } = useSession();

  // We don't know yet whether someone is signed in, so don't show either screen.
  if (isLoading) return null;

  const isSignedIn = session !== null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="add-clothing"
            options={{ title: 'Add clothing', presentation: 'modal' }}
          />
          <Stack.Screen name="item/[id]" options={{ title: 'Details' }} />
          <Stack.Screen
            name="item/[id]/edit"
            options={{ title: 'Edit details', presentation: 'modal' }}
          />
          <Stack.Screen
            name="create-outfit"
            options={{ title: 'Create outfit', presentation: 'modal' }}
          />
          <Stack.Screen name="outfit/[id]" options={{ title: 'Outfit' }} />
          <Stack.Screen
            name="outfit/[id]/edit"
            options={{ title: 'Edit outfit', presentation: 'modal' }}
          />
        </Stack.Protected>

        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="sign-in" options={{ title: 'Sign in', headerShown: false }} />
          <Stack.Screen name="sign-up" options={{ title: 'Sign up', headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
