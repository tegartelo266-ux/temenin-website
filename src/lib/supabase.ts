import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** True jika env Supabase sudah terisi (lokal maupun Vercel). */
export const hasSupabase = Boolean(url && key)

/**
 * Client Supabase untuk browser.
 * Hanya memakai publishable/anon key — jangan pernah service_role key di sini.
 */
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  key || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
)
