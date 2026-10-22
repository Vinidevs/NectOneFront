'use client'

import { type ReactNode } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { routes } from '@/lib/routes'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import { ProtectedRoute } from './ProtectedRoute'

/**
 * Rota só de organizador. Passa antes pelo ProtectedRoute (sessão carregando ou
 * ausente), então a página embrulhada já pode assumir `user.role === 'organizador'`.
 */
export function OrganizerRoute({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <SomenteOrganizador>{children}</SomenteOrganizador>
    </ProtectedRoute>
  )
}

function SomenteOrganizador({ children }: { children: ReactNode }) {
  const { isOrganizer } = useAuth()

  if (!isOrganizer) {
    return (
      <EventStateMessage
        title="Acesso restrito"
        description="Somente organizadores podem acessar esta área."
      >
        <Link
          href={routes.eventos.lista}
          className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
        >
          Ver todos os eventos
        </Link>
      </EventStateMessage>
    )
  }

  return <>{children}</>
}
