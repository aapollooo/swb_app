import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

// These will be set via environment variables or Constants.manifest
// For now, we'll use placeholder values - users need to add their own Supabase credentials
const supabaseUrl = 'https://wzgcmwdgfczoaaunqevz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1dXhqZ3hkdGZ3bm5jdWFtdm5zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0Nzk5ODEsImV4cCI6MjA4NDA1NTk4MX0.yOc4w0bXU1ViD328_A8lkmLZE3C7q5guMmg_tJZoWRw';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL and Anon Key are required. Please add them to app.json or environment variables.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
