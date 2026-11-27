'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CalendarX2, CheckCircle2, CreditCard, Hourglass, Loader2, Ticket, UserPlus } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/ToastProvider'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { Modal } from '@/components/ui/Modal'
import { TextField } from '@/components/ui/TextField'
import { formatarPreco } from '@/lib/formatters'
import {
  cancelRegistration,
  cpfNecessario,
  getRegistrationErrorMessage,
  joinWaitlist,
  leaveWaitlist,
  registerForEvent,
  registrationFailure,
} from '@/api/registrations'
import type { EventDetailData } from '@/api/events'
import { routes } from '@/lib/routes'

export type ResumoInscricao = Pick<EventDetailData, 'isRegistered' | 'vagasRestantes' | 'inscritos'> &
  Partial<Pick<EventDetailData, 'meuIngresso' | 'naListaDeEspera' | 'posicaoNaFila' | 'listaDeEspera' | 'pagamentoPendente'>>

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
  const [cpfModal, setCpfModal] = useState<{ aberto: boolean; erro?: string }>({ aberto: false })
  const [cpf, setCpf] = useState('')

  const { isRegistered, vagasRestantes, inscritos } = event
  const pago = !event.gratuito && event.preco !== null && event.preco > 0

  // Mexe nas vagas só quando o evento tem capacidade (null = sem limite).
  function ajustarVagas(delta: number) {
    return vagasRestantes === null ? null : Math.max(vagasRestantes + delta, 0)
  }

  async function handleRegister(cpfInformado?: string) {
    setIsSubmitting(true)

    try {
      const { data } = await registerForEvent(event.id, cpfInformado)

      // Evento pago: a vaga só é confirmada depois do pagamento na Asaas.
      if (data.status === 'PENDENTE_PAGAMENTO' && data.checkoutUrl) {
        setCpfModal({ aberto: false })
        onChange({ isRegistered: false, inscritos, vagasRestantes, pagamentoPendente: { checkoutUrl: data.checkoutUrl } })
        addToast({
          type: 'success',
          title: 'Pagamento gerado',
          description: 'Abrindo a página de pagamento. Sua vaga é confirmada assim que o pagamento for aprovado.',
        })
        window.location.href = data.checkoutUrl
        return
      }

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
      // Evento pago sem CPF salvo: pede o CPF e tenta de novo.
      const erroCpf = cpfNecessario(error)
      if (erroCpf) {
        setCpfModal({ aberto: true, erro: cpfInformado ? erroCpf : undefined })
        return
      }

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
      const eraPendente = Boolean(event.pagamentoPendente)
      onChange({
        isRegistered: false,
        inscritos: eraPendente ? inscritos : Math.max(inscritos - 1, 0),
        vagasRestantes: eraPendente ? vagasRestantes : ajustarVagas(1),
        meuIngresso: null,
        pagamentoPendente: null,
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

  if (event.pagamentoPendente) {
    return (
      <>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <a
            href={event.pagamentoPendente.checkoutUrl}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px md:w-auto"
          >
            <CreditCard className="size-4" />
            Pagamento pendente · pagar agora
          </a>
          <button
            type="button"
            onClick={() => setShowCancelModal(true)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-nect-border px-5 py-2.5 text-sm font-semibold text-nect-gray transition-colors hover:text-nect-white md:w-auto"
          >
            Desistir
          </button>
        </div>
        <ConfirmModal
          isOpen={showCancelModal}
          title="Desistir da compra"
          description="A fatura em aberto será cancelada. Você pode comprar de novo enquanto houver vagas."
          confirmLabel="Sim, desistir"
          cancelLabel="Voltar"
          variant="danger"
          isLoading={isSubmitting}
          onConfirm={handleCancel}
          onCancel={() => setShowCancelModal(false)}
        />
      </>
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
    <>
      <button
        type="button"
        onClick={() => handleRegister()}
        disabled={isSubmitting}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 md:w-auto md:self-start"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            {pago ? 'Gerando pagamento...' : 'Inscrevendo...'}
          </>
        ) : (
          <>
            {pago ? <CreditCard className="size-4" /> : <Ticket className="size-4" />}
            {pago ? 'Comprar ingresso' : 'Inscrever-se'}
            {vagasRestantes !== null && (
              <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold">
                {vagasRestantes} vaga{vagasRestantes !== 1 ? 's' : ''}
              </span>
            )}
          </>
        )}
      </button>

      <Modal
        isOpen={cpfModal.aberto}
        title="Informe seu CPF"
        description="A Asaas, nossa parceira de pagamentos, precisa do CPF para emitir a cobrança. Pedimos só na primeira compra."
        onClose={() => setCpfModal({ aberto: false })}
        className="max-w-md"
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            void handleRegister(cpf)
          }}
        >
          <TextField
            label="CPF"
            name="cpf"
            inputMode="numeric"
            autoComplete="off"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(e) => setCpf(e.target.value.replace(/[^\d.-]/g, '').slice(0, 14))}
            error={cpfModal.erro}
            autoFocus
          />
          <button
            type="submit"
            disabled={isSubmitting || cpf.replace(/\D/g, '').length !== 11}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
            Ir para o pagamento · {formatarPreco(event.preco)}
          </button>
        </form>
      </Modal>
    </>
  )
}
