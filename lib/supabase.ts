import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// This "client" is what you'll use throughout your app to fetch songs
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
