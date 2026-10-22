'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CalendarX2, CheckCircle2, Loader2, Ticket, UserPlus, Users } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/ToastProvider'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import {
  cancelRegistration,
  getRegistrationErrorMessage,
  registerForEvent,
} from '@/api/registrations'
import type { EventData } from '@/api/events'
import { routes } from '@/lib/routes'

interface EventRegistrationButtonProps {
  event: EventData
  /** Vem do GET /events/:id quando o backend expor. Default: false. */
  isRegistered?: boolean
  /** Vem do GET /events/:id quando o backend expor. Null = sem limite definido. */
  vagasRestantes?: number | null
}

export function EventRegistrationButton({
  event,
  isRegistered: initialIsRegistered = false,
  vagasRestantes,
}: EventRegistrationButtonProps) {
  const { user, status } = useAuth()
  const { addToast } = useToast()

  const [isRegistered, setIsRegistered] = useState(initialIsRegistered)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)

  // 1. Verificando sessão
  if (status === 'loading') {
    return (
      <button
        type="button"
        disabled
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-nect-violet px-6 py-3 text-sm font-semibold text-nect-white opacity-50 md:w-auto"
      >
        <Loader2 className="size-4 animate-spin" />
        Verificando...
      </button>
    )
  }

  // 2. Não logado
  if (status === 'unauthenticated' || !user) {
    return (
      <Link
        href={routes.autenticacao.login}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0 md:w-auto"
      >
        <UserPlus className="size-4" />
        Entrar para se inscrever
      </Link>
    )
  }

  // 3. É o organizador dono — não mostra botão (mas mostra badge informativo)
  if (user.id === event.organizadorId) {
    return (
      <span className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-nect-border bg-white/5 px-5 py-2.5 text-sm font-medium text-nect-gray md:w-auto">
        <CheckCircle2 className="size-4 text-nect-violet" />
        Você é o organizador deste evento
      </span>
    )
  }

  // 4. Rascunho — não deve aparecer pra quem não é o dono (mas por segurança: some)
  if (event.status === 'draft') {
    return null
  }

  // 5. Evento encerrado
  const isPast = new Date(event.dataHora).getTime() < Date.now()
  if (isPast) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-nect-border bg-nect-bg px-6 py-3 text-sm font-semibold text-nect-gray opacity-70 md:w-auto"
      >
        <CalendarX2 className="size-4" />
        Evento encerrado
      </button>
    )
  }

  // 6. Já inscrito — botão de cancelar (danger)
  if (isRegistered) {
    return (
      <>
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400">
            <CheckCircle2 className="size-4" />
            Você está inscrito
          </span>
          <button
            type="button"
            onClick={() => setShowCancelModal(true)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-6 py-3 text-sm font-semibold text-rose-400 transition-colors duration-200 hover:bg-rose-500/20 md:w-auto"
          >
            Cancelar inscrição
          </button>
        </div>

        <ConfirmModal
          isOpen={showCancelModal}
          title="Cancelar inscrição"
          description={
            <>
              Tem certeza que deseja cancelar sua inscrição no evento{' '}
              <strong className="text-nect-white">{event.titulo}</strong>? Você poderá se
              inscrever novamente enquanto houver vagas.
            </>
          }
          confirmLabel="Sim, cancelar"
          cancelLabel="Manter inscrição"
          variant="danger"
          isLoading={isSubmitting}
          onConfirm={handleCancel}
          onCancel={() => setShowCancelModal(false)}
        />
      </>
    )
  }

  // 7. Vagas esgotadas (só checa se o backend informou)
  if (vagasRestantes !== null && vagasRestantes !== undefined && vagasRestantes <= 0) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-nect-border bg-nect-bg px-6 py-3 text-sm font-semibold text-nect-gray opacity-70 md:w-auto"
      >
        <Users className="size-4" />
        Vagas esgotadas
      </button>
    )
  }

  // 8. Default — pode se inscrever
  return (
    <button
      type="button"
      onClick={handleRegister}
      disabled={isSubmitting}
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 md:w-auto"
    >
      {isSubmitting ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Inscrevendo...
        </>
      ) : (
        <>
          <Ticket className="size-4" />
          Inscrever-se
          {vagasRestantes !== null && vagasRestantes !== undefined && (
            <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold">
              {vagasRestantes} vaga{vagasRestantes !== 1 ? 's' : ''}
            </span>
          )}
        </>
      )}
    </button>
  )

  async function handleRegister() {
    setIsSubmitting(true)

    try {
      await registerForEvent(event.id)
      setIsRegistered(true)

      addToast({
        type: 'success',
        title: 'Inscrição confirmada!',
        description: `Você está inscrito em "${event.titulo}".`,
      })
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Não foi possível se inscrever',
        description: getRegistrationErrorMessage(error),
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleCancel() {
    setIsSubmitting(true)

    try {
      await cancelRegistration(event.id)
      setIsRegistered(false)
      setShowCancelModal(false)

      addToast({
        type: 'success',
        title: 'Inscrição cancelada',
        description: `Sua inscrição em "${event.titulo}" foi cancelada.`,
      })
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Não foi possível cancelar',
        description: getRegistrationErrorMessage(error),
      })
    } finally {
      setIsSubmitting(false)
    }
  }
}