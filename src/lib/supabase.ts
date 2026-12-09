import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** True only when the user has supplied real Supabase credentials (see .env.example). */
export const supabaseConfigured = Boolean(url && anonKey && !url.includes('your-project'))

/**
 * Supabase client. Created only when configured — otherwise null and the app
 * runs in clearly-labelled Local mode (offline cache only, see store.tsx).
 * The anon key is a public publishable key; the service-role key must NEVER
 * appear in frontend code or env vars shipped to the browser.
 */
export const supabase = supabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null

export const SUPABASE_SETUP_URL = 'https://supabase.com/dashboard'
