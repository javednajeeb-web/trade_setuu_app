// src/lib/supabase.js
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

let supabase = null;

try {
  const { createClient } = require('@supabase/supabase-js');

  const extra =
    Constants?.expoConfig?.extra ||
    Constants?.manifest?.extra ||
    {};

  const supabaseUrl =
    process.env.EXPO_PUBLIC_SUPABASE_URL ||
    extra.supabaseUrl ||
    '';

  const supabaseAnonKey =
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
    extra.supabaseAnonKey ||
    '';

  if (supabaseUrl && supabaseAnonKey && typeof createClient === 'function') {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
} catch (error) {
  supabase = null;
}

export { supabase };
export default supabase;
