'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import { getMe, type RegisterResponse } from '@/api/auth'
import { routes } from '@/lib/routes'

const TOKEN_KEY = 'nectone:token'
const USER_KEY = 'nectone:user'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

interface AuthContextValue {
  user: RegisterResponse | null
  token: string | null
  status: AuthStatus
  isAuthenticated: boolean
  isOrganizer: boolean
  login: (token: string, user: RegisterResponse) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<RegisterResponse | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  // Carrega a sessão uma única vez na montagem do provider.
  // Se existir token no localStorage, valida com GET /auth/me.
  useEffect(() => {
    let active = true

    const storedToken = window.localStorage.getItem(TOKEN_KEY)

    if (!storedToken) {
      setStatus('unauthenticated')
      return
    }

    ;(async () => {
      try {
        const { data } = await getMe()
        if (!active) return

        setUser(data)
        setToken(storedToken)
        setStatus('authenticated')
        window.localStorage.setItem(USER_KEY, JSON.stringify(data))
      } catch {
        if (!active) return

        // Token inválido/expirado → limpa e volta pro estado "não logado".
        window.localStorage.removeItem(TOKEN_KEY)
        window.localStorage.removeItem(USER_KEY)
        setUser(null)
        setToken(null)
        setStatus('unauthenticated')
      }
    })()

    return () => {
      active = false
    }
  }, [])

  const login = useCallback((newToken: string, newUser: RegisterResponse) => {
    window.localStorage.setItem(TOKEN_KEY, newToken)
    window.localStorage.setItem(USER_KEY, JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
    setStatus('unauthenticated')
    router.replace(routes.autenticacao.login)
  }, [router])

  // Quando o Axios detecta um 401 (token expirado no meio de uma request),
  // dispara este evento e o provider se encarrega de deslogar e redirecionar.
  useEffect(() => {
    const handler = () => {
      window.localStorage.removeItem(TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
      setToken(null)
      setUser(null)
      setStatus('unauthenticated')
      router.replace(routes.autenticacao.login)
    }

    window.addEventListener('nectone:unauthorized', handler)
    return () => window.removeEventListener('nectone:unauthorized', handler)
  }, [router])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      status,
      isAuthenticated: status === 'authenticated',
      isOrganizer: status === 'authenticated' && user?.role === 'organizador',
      login,
      logout,
    }),
    [user, token, status, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de um <AuthProvider>')
  }
  return ctx
}