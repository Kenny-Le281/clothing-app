import { supabase } from "@/lib/supabase";

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;

  // With email confirmation on, Supabase returns no error for an email that is
  // already registered, just a user with an empty identities list.
  if (data.user?.identities?.length === 0) {
    throw new Error("An account with this email already exists. Sign in instead.");
  }

  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
