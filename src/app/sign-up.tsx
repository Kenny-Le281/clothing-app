import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AuthLayout } from '@/components/auth-layout';
import { AuthLink } from '@/components/auth-link';
import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { signUp } from '@/lib/auth';

const MIN_PASSWORD_LENGTH = 8;

type FormErrors = { email?: string; password?: string; form?: string };

function validate(email: string, password: string): FormErrors {
  const errors: FormErrors = {};
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return errors;
}

export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  async function handleSignUp() {
    if (isLoading) return;

    const trimmedEmail = email.trim();
    const newErrors = validate(trimmedEmail, password);
    setErrors(newErrors);
    if (newErrors.email || newErrors.password) return;

    setIsLoading(true);
    try {
      const { session } = await signUp(trimmedEmail, password);
      if (!session) {
        // No session means Supabase wants the email confirmed first.
        setNeedsConfirmation(true);
      }
    } catch (e) {
      setErrors({ form: e instanceof Error ? e.message : 'Something went wrong. Try again.' });
    }
    setIsLoading(false);
  }

  if (needsConfirmation) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle={`We sent a confirmation link to ${email.trim()}.`}>
        <AuthLink question="Already confirmed?" action="Sign in" href="/sign-in" />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your closet"
      subtitle="Save the clothes you own and turn them into outfits.">
      <View style={styles.form}>
        <TextField
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <TextField
          ref={passwordRef}
          label="Password"
          placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          autoCapitalize="none"
          autoComplete="new-password"
          secureTextEntry
          returnKeyType="go"
          onSubmitEditing={handleSignUp}
        />
      </View>

      {errors.form && (
        <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
          {errors.form}
        </ThemedText>
      )}

      <Button title="Create account" onPress={handleSignUp} isLoading={isLoading} />
      <AuthLink question="Already have an account?" action="Sign in" href="/sign-in" />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
});
