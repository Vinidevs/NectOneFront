'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getUnreadCount, markAllNotificationsRead, markNotificationRead } from '@/api/notifications'
import { useAuth } from './AuthContext'

/** De quanto em quanto tempo o sino confere se chegou algo novo. */
const INTERVALO = 60_000

interface NotificationsContextValue {
  naoLidas: number
  /** Reconsulta a contagem (ex: depois de uma ação que gera notificação). */
  atualizar: () => void
  marcarLida: (id: string) => Promise<void>
  marcarTodasLidas: () => Promise<void>
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null)

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const [naoLidas, setNaoLidas] = useState(0)

  const atualizar = useCallback(() => {
    if (!isAuthenticated) return
    getUnreadCount()
      .then(({ data }) => setNaoLidas(data.naoLidas))
      .catch(() => {})
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated) {
      setNaoLidas(0)
      return
    }

    atualizar()
    // Só consulta com a aba visível; ao voltar para ela, consulta na hora.
    const timer = setInterval(() => document.visibilityState === 'visible' && atualizar(), INTERVALO)
    const aoVoltar = () => document.visibilityState === 'visible' && atualizar()
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [isAuthenticated, atualizar])

  const marcarLida = useCallback(async (id: string) => {
    await markNotificationRead(id)
    setNaoLidas((n) => Math.max(n - 1, 0))
  }, [])

  const marcarTodasLidas = useCallback(async () => {
    await markAllNotificationsRead()
    setNaoLidas(0)
  }, [])

  const value = useMemo(
    () => ({ naoLidas, atualizar, marcarLida, marcarTodasLidas }),
    [naoLidas, atualizar, marcarLida, marcarTodasLidas],
  )

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error('useNotifications deve ser usado dentro de um <NotificationsProvider>')
  return ctx
}
