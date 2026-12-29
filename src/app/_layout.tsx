import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { useSession } from '@/hooks/use-session';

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
          <Stack.Screen name="index" options={{ title: 'Closet' }} />
          <Stack.Screen
            name="add-clothing"
            options={{ title: 'Add clothing', presentation: 'modal' }}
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
