import { createClient } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'

const url = (import.meta.env.VITE_SUPABASE_URL as string) || 'https://placeholder.supabase.co'
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || 'placeholder-key'

/** Admin membuat akun login talent (email + password) dan menautkannya ke data talent. */
export async function createTalentAccount(talentId: string, email: string, password: string, name: string) {
  const mail = email.trim().toLowerCase()

  const { data: exists } = await supabase.from('profiles').select('id').eq('email', mail).maybeSingle()
  if (exists) throw new Error('Email sudah terdaftar. Gunakan email lain.')

  // Client terpisah agar signup tidak mengubah sesi admin yang sedang login.
  const temp = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const { data, error } = await temp.auth.signUp({
    email: mail,
    password,
    options: { data: { name } },
  })
  if (error) throw new Error(error.message)

  const uid = data.user?.id
  if (!uid) throw new Error('Gagal membuat akun talent. Pastikan konfirmasi email di Supabase dimatikan.')

  const { error: profileError } = await supabase.from('profiles').update({ role: 'talent', name }).eq('id', uid)
  if (profileError) throw new Error(profileError.message)

  const { error: accountError } = await supabase.from('talent_accounts').insert({ talent_id: talentId, user_id: uid, email: mail })
  if (accountError) throw new Error(accountError.message)

  return uid
}

export async function listTalentAccounts() {
  const { data, error } = await supabase.from('talent_accounts').select('talent_id,user_id,email')
  if (error) return []
  return data as { talent_id: string; user_id: string; email: string }[]
}
