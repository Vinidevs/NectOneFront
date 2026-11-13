'use client'

import { useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { routes } from '@/lib/routes'
import { LoadingScreen } from '@/components/ui/LoadingScreen'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      // Guarda onde a pessoa estava para o login trazer de volta.
      router.replace(routes.autenticacao.loginCom(window.location.pathname + window.location.search))
    }
  }, [status, router])

  if (status === 'loading') {
    return <LoadingScreen label="Verificando a sua sessão..." />
  }

  if (status === 'unauthenticated') {
    // Enquanto o router.replace acontece, evitamos flash de conteúdo
    return <LoadingScreen label="Redirecionando..." />
  }

  return <>{children}</>
}