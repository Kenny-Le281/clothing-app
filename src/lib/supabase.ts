import 'expo-sqlite/localStorage/install';
import { createClient } from '@supabase/supabase-js';

// Expo inlines EXPO_PUBLIC_* values at build time, so they must be read with
// static `process.env.NAME` access.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error('Missing Supabase config. Copy .env.example to .env.local and fill in the values.');
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
