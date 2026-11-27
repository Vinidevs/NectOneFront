'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, CreditCard, Hourglass, Pencil, QrCode, Star } from 'lucide-react'
import { routes } from '@/lib/routes'
import EventCard from '@/components/ui/EventCard'
import { StarDisplay } from '@/components/ui/StarRating'
import type { MyRegistration } from '@/api/registrations'
import { useAuth } from '@/contexts/AuthContext'
import { TicketModal } from './TicketModal'
import { ReviewModal } from './ReviewModal'

const acao =
  'inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-colors duration-200'

/**
 * Card de "Minhas inscrições": o card do evento e, embaixo, o que a pessoa faz
 * com a inscrição. Evento futuro mostra o ingresso; evento que já passou pede
 * (ou mostra) a avaliação.
 */
export function InscricaoCard({ inscricao }: { inscricao: MyRegistration }) {
  const { user } = useAuth()
  const [ingressoAberto, setIngressoAberto] = useState(false)
  const [avaliacaoAberta, setAvaliacaoAberta] = useState(false)
  const [minhaAvaliacao, setMinhaAvaliacao] = useState(inscricao.minhaAvaliacao)

  const { evento } = inscricao
  const encerrado = new Date(evento.dataHora).getTime() < Date.now()

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex-1">
        <EventCard evento={evento} apagado={encerrado} />
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-nect-border bg-nect-card/70 p-2">
        {inscricao.checkinEm && (
          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-nect-violet/15 px-2.5 py-2 text-xs font-semibold text-nect-lilac"
            title="Você fez check-in neste evento"
          >
            <CheckCircle2 className="size-3.5" />
            Presente
          </span>
        )}

        {inscricao.status === 'PENDENTE_PAGAMENTO' ? (
          <a
            href={inscricao.checkoutUrl ?? routes.eventos.detalhe(evento.id)}
            className={`${acao} border border-nect-coral/30 bg-nect-coral/10 text-nect-coral hover:bg-nect-coral/20`}
          >
            <CreditCard className="size-4" />
            Pagamento pendente · pagar agora
          </a>
        ) : inscricao.status === 'LISTA_ESPERA' ? (
          <Link
            href={routes.eventos.detalhe(evento.id)}
            className={`${acao} border border-nect-lilac/30 bg-nect-lilac/10 text-nect-white hover:bg-nect-lilac/20`}
          >
            <Hourglass className="size-4 text-nect-lilac" />
            Lista de espera · {inscricao.posicaoNaFila}º lugar
          </Link>
        ) : !encerrado ? (
          <button
            type="button"
            onClick={() => setIngressoAberto(true)}
            className={`${acao} bg-brand-gradient text-nect-white shadow-md shadow-nect-violet/20`}
          >
            <QrCode className="size-4" />
            Ver ingresso
          </button>
        ) : inscricao.podeAvaliar ? (
          minhaAvaliacao ? (
            <button
              type="button"
              onClick={() => setAvaliacaoAberta(true)}
              className={`${acao} border border-nect-border bg-white/5 text-nect-white hover:bg-white/10`}
              aria-label={`Sua nota: ${minhaAvaliacao.nota} de 5. Editar avaliação`}
            >
              <StarDisplay value={minhaAvaliacao.nota} size="xs" />
              <Pencil className="size-3.5 text-nect-gray" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAvaliacaoAberta(true)}
              className={`${acao} border border-nect-coral/30 bg-nect-coral/10 text-nect-coral hover:bg-nect-coral/20`}
            >
              <Star className="size-4" />
              Avaliar evento
            </button>
          )
        ) : null}
      </div>

      <TicketModal
        isOpen={ingressoAberto}
        onClose={() => setIngressoAberto(false)}
        codigo={inscricao.codigoCheckin}
        checkinEm={inscricao.checkinEm}
        evento={evento}
        participante={user?.name}
      />
      {avaliacaoAberta && (
        <ReviewModal
          isOpen={avaliacaoAberta}
          onClose={() => setAvaliacaoAberta(false)}
          eventoId={evento.id}
          eventoTitulo={evento.titulo}
          atual={minhaAvaliacao}
          onSaved={setMinhaAvaliacao}
        />
      )}
    </div>
  )
}
