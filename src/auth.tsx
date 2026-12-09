import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from './lib/supabase'

export type User = { id: string; name: string; email: string; role: 'user' | 'admin' }

type AuthValue = {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (name: string, email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthCtx = createContext<AuthValue>(null as never)
export const useAuth = () => useContext(AuthCtx)

const friendly = (msg: string) => {
  const m = msg.toLowerCase()
  if (m.includes('invalid login credentials')) return 'Email atau kata sandi salah.'
  if (m.includes('already registered') || m.includes('already been registered')) return 'Email sudah terdaftar. Silakan masuk.'
  if (m.includes('password should be at least')) return 'Kata sandi minimal 6 karakter.'
  if (m.includes('email not confirmed')) return 'Email belum dikonfirmasi. Cek inbox emailmu.'
  return msg
}

async function loadProfile(): Promise<User | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  const authUser = session?.user
  if (!authUser) return null

  const { data } = await supabase.from('profiles').select('name,email,role').eq('id', authUser.id).maybeSingle()
  const meta = authUser.user_metadata as { name?: string; full_name?: string } | undefined
  return {
    id: authUser.id,
    email: (data?.email as string) || authUser.email || '',
    name: meta?.full_name || meta?.name || (data?.name as string) || authUser.email?.split('@')[0] || 'User',
    role: (data?.role as 'user' | 'admin') || 'user',
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const next = await loadProfile()
    setUser(next)
    setLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
    const { data } = supabase.auth.onAuthStateChange(() => {
      void refresh()
    })
    return () => data.subscription.unsubscribe()
  }, [refresh])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) return friendly(error.message)
      await refresh()
      return null
    },
    [refresh],
  )

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { name: name.trim() } },
      })
      if (error) return friendly(error.message)
      if (!data.session) return 'Cek email untuk konfirmasi akun, lalu masuk.'
      await refresh()
      return null
    },
    [refresh],
  )

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
  }, [])

  return <AuthCtx.Provider value={{ user, loading, signIn, signUp, signOut, refresh }}>{children}</AuthCtx.Provider>
}
