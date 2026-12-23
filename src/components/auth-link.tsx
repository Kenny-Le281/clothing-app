import { Link, type Href } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AuthLinkProps = {
  question: string;
  action: string;
  href: Href;
};

/** The "Already have an account? Sign in" line under each auth form. */
export function AuthLink({ question, action, href }: AuthLinkProps) {
  const theme = useTheme();

  return (
    <ThemedText type="small" themeColor="textSecondary" style={styles.text}>
      {question}{' '}
      <Link href={href} replace style={[styles.link, { color: theme.text }]}>
        {action}
      </Link>
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  text: {
    textAlign: 'center',
    paddingVertical: Spacing.two,
  },
  link: {
    fontWeight: 700,
  },
});
