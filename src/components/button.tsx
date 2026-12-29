import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
};

export function Button({ title, onPress, isLoading = false, variant = 'primary' }: ButtonProps) {
  const theme = useTheme();
  const backgroundColor = {
    primary: theme.text,
    secondary: theme.backgroundElement,
    danger: theme.danger,
  }[variant];
  const textColor = variant === 'secondary' ? 'text' : 'background';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ busy: isLoading, disabled: isLoading }}
      disabled={isLoading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor },
        (pressed || isLoading) && styles.dimmed,
      ]}>
      {isLoading ? (
        <ActivityIndicator color={theme[textColor]} />
      ) : (
        <ThemedText themeColor={textColor} style={styles.title}>
          {title}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: {
    opacity: 0.7,
  },
  title: {
    fontWeight: 700,
  },
});
