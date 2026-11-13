'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CalendarX2, CheckCircle2, Hourglass, Loader2, Ticket, UserPlus } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/ToastProvider'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import {
  cancelRegistration,
  getRegistrationErrorMessage,
  joinWaitlist,
  leaveWaitlist,
  registerForEvent,
  registrationFailure,
} from '@/api/registrations'
import type { EventDetailData } from '@/api/events'
import { routes } from '@/lib/routes'

export type ResumoInscricao = Pick<EventDetailData, 'isRegistered' | 'vagasRestantes' | 'inscritos'> &
  Partial<Pick<EventDetailData, 'meuIngresso' | 'naListaDeEspera' | 'posicaoNaFila' | 'listaDeEspera'>>

interface EventRegistrationButtonProps {
  event: EventDetailData
  /** Devolve o resumo atualizado para a página refletir as vagas sem recarregar. */
  onChange: (resumo: ResumoInscricao) => void
}

const botaoDesabilitado =
  'inline-flex w-full items-center justify-center gap-2 rounded-full border border-nect-border bg-nect-bg px-6 py-3 text-sm font-semibold text-nect-gray opacity-70 md:w-auto'

export function EventRegistrationButton({ event, onChange }: EventRegistrationButtonProps) {
  const { user, status } = useAuth()
  const { addToast } = useToast()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)

  const { isRegistered, vagasRestantes, inscritos } = event

  // Mexe nas vagas só quando o evento tem capacidade (null = sem limite).
  function ajustarVagas(delta: number) {
    return vagasRestantes === null ? null : Math.max(vagasRestantes + delta, 0)
  }

  async function handleRegister() {
    setIsSubmitting(true)

    try {
      const { data } = await registerForEvent(event.id)
      onChange({
        isRegistered: true,
        inscritos: inscritos + 1,
        vagasRestantes: ajustarVagas(-1),
        meuIngresso: { codigoCheckin: data.codigoCheckin, checkinEm: data.checkinEm },
      })
      addToast({
        type: 'success',
        title: 'Inscrição confirmada!',
        description: `Seu ingresso para "${event.titulo}" já está disponível. Enviamos os detalhes para o seu e-mail.`,
      })
    } catch (error) {
      // 409 diz algo sobre o estado real: sincroniza o botão em vez de só avisar.
      const motivo = registrationFailure(error)
      if (motivo === 'duplicada') onChange({ isRegistered: true, inscritos, vagasRestantes })
      if (motivo === 'esgotada') onChange({ isRegistered: false, inscritos, vagasRestantes: 0 })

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
      onChange({
        isRegistered: false,
        inscritos: Math.max(inscritos - 1, 0),
        vagasRestantes: ajustarVagas(1),
        meuIngresso: null,
      })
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

  async function handleEntrarNaFila() {
    setIsSubmitting(true)
    try {
      const { data } = await joinWaitlist(event.id)
      onChange({
        isRegistered: false,
        inscritos,
        vagasRestantes,
        naListaDeEspera: true,
        posicaoNaFila: data.posicaoNaFila,
        listaDeEspera: event.listaDeEspera + 1,
      })
      addToast({
        type: 'success',
        title: 'Você entrou na lista de espera',
        description: `Posição ${data.posicaoNaFila}. Se abrir vaga, sua inscrição é confirmada na hora e você recebe um aviso.`,
      })
    } catch (error) {
      addToast({ type: 'error', title: 'Não foi possível entrar na fila', description: getRegistrationErrorMessage(error) })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSairDaFila() {
    setIsSubmitting(true)
    try {
      await leaveWaitlist(event.id)
      onChange({
        isRegistered: false,
        inscritos,
        vagasRestantes,
        naListaDeEspera: false,
        posicaoNaFila: null,
        listaDeEspera: Math.max(event.listaDeEspera - 1, 0),
      })
      addToast({ type: 'success', title: 'Você saiu da lista de espera', description: 'Seu lugar na fila foi liberado.' })
    } catch (error) {
      addToast({ type: 'error', title: 'Não foi possível sair da fila', description: getRegistrationErrorMessage(error) })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Sessão ainda carregando
  if (status === 'loading') {
    return (
      <button type="button" disabled className={botaoDesabilitado}>
        <Loader2 className="size-4 animate-spin" />
        Verificando...
      </button>
    )
  }

  // Não logado
  if (status === 'unauthenticated' || !user) {
    return (
      <Link
        href={routes.autenticacao.loginCom(routes.eventos.detalhe(event.id))}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0 md:w-auto"
      >
        <UserPlus className="size-4" />
        Entrar para se inscrever
      </Link>
    )
  }

  // O próprio organizador: sem botão, só o aviso
  if (user.id === event.organizadorId) {
    return (
      <span className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-nect-border bg-white/5 px-5 py-2.5 text-sm font-medium text-nect-gray md:w-auto md:self-start">
        <CheckCircle2 className="size-4 text-nect-violet" />
        Você é o organizador deste evento
      </span>
    )
  }

  // Rascunho só é visível ao dono; por segurança, nada para os outros
  if (event.status === 'draft') return null

  if (new Date(event.dataHora).getTime() < Date.now()) {
    return (
      <span className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-nect-border bg-nect-bg px-6 py-3 text-sm font-semibold text-nect-gray md:w-auto md:self-start">
        <CalendarX2 className="size-4" />
        {isRegistered ? 'Evento encerrado · você participou' : 'Evento encerrado'}
      </span>
    )
  }

  if (isRegistered) {
    return (
      <>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-nect-lilac">
            <CheckCircle2 className="size-4" />
            Você está inscrito
          </span>
          <button
            type="button"
            onClick={() => setShowCancelModal(true)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-nect-coral/30 bg-nect-coral/10 px-6 py-3 text-sm font-semibold text-nect-coral transition-colors duration-200 hover:bg-nect-coral/20 md:w-auto"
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
              <strong className="text-nect-white">{event.titulo}</strong>? Você poderá se inscrever
              novamente enquanto houver vagas.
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

  if (event.naListaDeEspera) {
    return (
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <span className="inline-flex items-center gap-2 rounded-2xl border border-nect-lilac/30 bg-nect-lilac/10 px-4 py-2.5 text-sm text-nect-white">
          <Hourglass className="size-4 text-nect-lilac" />
          <span>
            Você é o <strong>{event.posicaoNaFila}º</strong> da lista de espera. Avisamos se abrir vaga.
          </span>
        </span>
        <button
          type="button"
          onClick={handleSairDaFila}
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-nect-border px-5 py-2.5 text-sm font-semibold text-nect-gray transition-colors hover:text-nect-white disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          Sair da fila
        </button>
      </div>
    )
  }

  if (vagasRestantes === 0) {
    return (
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
        <button
          type="button"
          onClick={handleEntrarNaFila}
          disabled={isSubmitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-nect-lilac/40 bg-nect-lilac/10 px-6 py-3 text-sm font-semibold text-nect-white transition-colors hover:bg-nect-lilac/20 disabled:opacity-60 md:w-auto"
        >
          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Hourglass className="size-4 text-nect-lilac" />}
          Esgotado · entrar na lista de espera
        </button>
        <span className="text-center text-xs text-nect-gray md:text-left">
          {event.listaDeEspera ? `${event.listaDeEspera} na fila. ` : ''}Se alguém cancelar, a vaga é sua automaticamente.
        </span>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={handleRegister}
      disabled={isSubmitting}
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 md:w-auto md:self-start"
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
          {vagasRestantes !== null && (
            <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold">
              {vagasRestantes} vaga{vagasRestantes !== 1 ? 's' : ''}
            </span>
          )}
        </>
      )}
    </button>
  )
}
