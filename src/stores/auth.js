// ============================================================================
// Auth store
// Email + password auth (simpelt til udvikling)
// ============================================================================

import { supabase } from '../lib/supabase.js';

let currentUser = null;
const listeners = new Set();

export async function initAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  currentUser = session?.user ?? null;

  supabase.auth.onAuthStateChange((event, session) => {
    const prevUser = currentUser;
    currentUser = session?.user ?? null;
    if (prevUser?.id !== currentUser?.id) {
      listeners.forEach(fn => fn(currentUser));
    }
  });
}

export function getUser() {
  return currentUser;
}

export function isAuthed() {
  return currentUser !== null;
}

export function onAuthChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export async function signUp(email, password) {
  return supabase.auth.signUp({ email, password });
}

export async function signIn(email, password) {
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signOut() {
  return supabase.auth.signOut();
}