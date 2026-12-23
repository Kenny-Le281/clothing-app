import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type TextFieldProps = ComponentProps<typeof TextInput> & {
  label: string;
  error?: string;
};

export function TextField({ label, error, secureTextEntry, ...inputProps }: TextFieldProps) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isHidden, setIsHidden] = useState(true);

  const borderColor = error ? theme.danger : isFocused ? theme.text : theme.backgroundElement;

  return (
    <View style={styles.container}>
      <ThemedText type="smallBold">{label}</ThemedText>

      <View style={[styles.inputRow, { backgroundColor: theme.backgroundElement, borderColor }]}>
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          placeholderTextColor={theme.textSecondary}
          secureTextEntry={secureTextEntry && isHidden}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[styles.input, { color: theme.text }]}
        />

        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isHidden ? 'Show password' : 'Hide password'}
            onPress={() => setIsHidden(!isHidden)}
            style={styles.toggle}>
            <ThemedText type="small" themeColor="textSecondary">
              {isHidden ? 'Show' : 'Hide'}
            </ThemedText>
          </Pressable>
        )}
      </View>

      {error && (
        <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 52,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
  toggle: {
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
});
