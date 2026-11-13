'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { ArrowLeft, Calendar, Eye, MapPin, Navigation, Pencil, QrCode, Ticket, Users, UsersRound } from 'lucide-react'
import { formatarPreco } from '@/lib/formatters'
import { capaBackground } from '@/lib/capa'
import { getEventById, type EventDetailData } from '@/api/events'
import { useAuth } from '@/contexts/AuthContext'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import { EventRegistrationButton } from '@/components/eventos/EventRegistrationButton'
import { EventReviews } from '@/components/eventos/EventReviews'
import { EventShareActions } from '@/components/eventos/EventShareActions'
import { TicketModal } from '@/components/eventos/TicketModal'
import { StarDisplay } from '@/components/ui/StarRating'
import { SeloEvento } from '@/components/ui/SeloEvento'
import { MapaPonto } from '@/components/mapa'
import { distanciaEntre, formatarDistancia, linkComoChegar, useLocalizacao } from '@/lib/geo'
import { selosDoEvento } from '@/lib/selos'
import { iniciais } from '@/lib/formatters'
import { routes } from '@/lib/routes'

type RequestState = 'loading' | 'success' | 'not-found' | 'error'

function DetalheSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse px-5 pb-16 pt-10 md:pt-14">
      <div className="aspect-[2/1] w-full rounded-2xl bg-white/5" />
      <div className="mt-6 h-6 w-24 rounded-full bg-white/5" />
      <div className="mt-3 h-9 w-2/3 rounded bg-white/5" />
      <div className="mt-6 space-y-3">
        <div className="h-4 w-1/2 rounded bg-white/5" />
        <div className="h-4 w-1/3 rounded bg-white/5" />
        <div className="h-4 w-1/4 rounded bg-white/5" />
      </div>
    </div>
  )
}

export default function EventoDetalhePage() {
  const params = useParams<{ id: string }>()
  const { user, status: authStatus } = useAuth()

  const [event, setEvent] = useState<EventDetailData | null>(null)
  const [status, setStatus] = useState<RequestState>('loading')
  const [ingressoAberto, setIngressoAberto] = useState(false)
  const { coordenadas } = useLocalizacao()

  // A resposta muda conforme quem está logado (isRegistered), então espera a
  // sessão resolver antes de buscar: buscar antes e de novo depois contaria duas
  // visualizações. Trocar de conta busca outra vez.
  const viewerId = authStatus === 'loading' ? undefined : (user?.id ?? null)

  useEffect(() => {
    if (viewerId === undefined) return
    let active = true

    async function loadEvent() {
      setStatus('loading')

      try {
        const { data } = await getEventById(params.id)
        if (active) {
          setEvent(data)
          setStatus('success')
        }
      } catch (error) {
        if (!active) return

        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setStatus('not-found')
        } else {
          setStatus('error')
        }
      }
    }

    loadEvent()

    return () => {
      active = false
    }
  }, [params.id, viewerId])

  if (status === 'loading') {
    return <DetalheSkeleton />
  }

  if (status === 'not-found') {
    return (
      <EventStateMessage
        title="Evento não encontrado"
        description="O evento que você está procurando não existe ou foi removido."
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

  if (status === 'error' || !event) {
    return (
      <EventStateMessage
        title="Não foi possível carregar o evento"
        description="Tente novamente em instantes."
      />
    )
  }

  const dataObj = new Date(event.dataHora)
  const dataFormatada = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(dataObj)

  const ehOrganizadorDono = user?.id === event.organizadorId
  const temMapa = event.latitude !== null && event.longitude !== null
  const distancia =
    temMapa && coordenadas ? distanciaEntre(coordenadas, { lat: event.latitude!, lng: event.longitude! }) : null
  const selos = selosDoEvento(event)

  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-10 md:pt-14">
      <Link
        href={routes.eventos.lista}
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors duration-200 hover:text-nect-white"
      >
        <ArrowLeft className="size-4" />
        Voltar para eventos
      </Link>

      <article className="mt-5 overflow-hidden rounded-2xl border border-nect-border bg-nect-card shadow-[0_18px_40px_-28px_rgba(0,0,0,1)]">
        <div
          className="aspect-[2/1] w-full bg-cover bg-center"
          style={{
            backgroundImage: capaBackground(event.imagemCapa),
          }}
        />

        <div className="flex flex-col gap-6 p-5 md:p-8">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="w-fit rounded-full border border-nect-violet/20 bg-nect-violet/10 px-3 py-1 text-xs font-medium text-nect-lilac">
                {event.categoria}
              </span>

              {event.status === 'draft' && (
                <span className="w-fit rounded-full border border-nect-coral/30 bg-nect-coral/10 px-3 py-1 text-xs font-medium text-nect-coral">
                  Rascunho
                </span>
              )}

              {ehOrganizadorDono && (
                <Link
                  href={routes.gestaoEvento(event.id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-nect-white transition-colors duration-200 hover:bg-white/10"
                >
                  <Pencil className="size-3.5" />
                  Gerenciar evento
                </Link>
              )}
            </div>

            {selos.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selos.map((selo) => (
                  <SeloEvento key={selo.tipo} selo={selo} />
                ))}
              </div>
            )}
            <h1 className="font-heading text-3xl font-extrabold leading-tight text-nect-white md:text-4xl">
              {event.titulo}
            </h1>
            {event.avaliacaoMedia !== null && (
              <a
                href="#avaliacoes"
                className="inline-flex w-fit cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors hover:text-nect-white"
              >
                <StarDisplay value={event.avaliacaoMedia} />
                <span className="font-semibold text-nect-white">
                  {event.avaliacaoMedia.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}
                </span>
                <span>
                  ({event.totalAvaliacoes} {event.totalAvaliacoes === 1 ? 'avaliação' : 'avaliações'})
                </span>
              </a>
            )}
            {event.comunidade && (
              <p className="flex flex-wrap items-center gap-1.5 text-sm text-nect-gray">
                <UsersRound className="size-4 text-nect-violet" />
                Evento da comunidade
                <Link
                  href={routes.comunidades.detalhe(event.comunidade.id)}
                  className="cursor-pointer font-semibold text-nect-lilac underline decoration-nect-lilac/40 underline-offset-4 transition-colors duration-200 hover:decoration-nect-lilac"
                >
                  {event.comunidade.nome}
                </Link>
              </p>
            )}
          </div>

          <div className="grid gap-3 text-sm text-nect-white sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Calendar className="size-4 shrink-0 text-nect-violet" />
              <span>{dataFormatada}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-nect-violet" />
              <span>
                {event.local}
                {distancia !== null && (
                  <span className="ml-1.5 font-semibold text-nect-lilac">· a {formatarDistancia(distancia)} de você</span>
                )}
                {event.endereco && (
                  <span className="block text-xs text-nect-gray">{event.endereco}</span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Ticket className="size-4 shrink-0 text-nect-violet" />
              <span className={event.gratuito ? 'font-semibold text-nect-coral' : undefined}>
                {event.gratuito || event.preco === null ? 'Gratuito' : formatarPreco(event.preco)}
              </span>
            </div>
            {event.capacidade !== null && (
              <div className="flex items-center gap-2">
                <Users className="size-4 shrink-0 text-nect-violet" />
                <span>
                  {event.vagasRestantes === 0
                    ? `Esgotado · ${event.capacidade} vagas`
                    : `${event.vagasRestantes} de ${event.capacidade} vagas restantes`}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Eye className="size-4 shrink-0 text-nect-violet" />
              <span>
                {event.contadorVisualizacoes} visualizaç
                {event.contadorVisualizacoes === 1 ? 'ão' : 'ões'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
            <EventRegistrationButton
              event={event}
              onChange={(resumo) => setEvent((atual) => (atual ? { ...atual, ...resumo } : atual))}
            />
            {event.meuIngresso && !event.encerrado && (
              <button
                type="button"
                onClick={() => setIngressoAberto(true)}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0 md:w-auto"
              >
                <QrCode className="size-4" />
                Ver meu ingresso
              </button>
            )}
          </div>

          <EventShareActions evento={event} />

          {/* Onde fica */}
          <div className="overflow-hidden rounded-2xl border border-nect-border">
            {temMapa && (
              <div className="relative h-56 md:h-64">
                <MapaPonto ponto={{ lat: event.latitude!, lng: event.longitude! }} voce={coordenadas} />
              </div>
            )}
            <div className="flex flex-col gap-3 bg-nect-bg/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-sm text-nect-white">
                <MapPin className="mt-0.5 size-4 shrink-0 text-nect-violet" />
                <span>
                  {event.endereco ? `${event.endereco}, ` : ''}
                  {event.local}
                </span>
              </p>
              <a
                href={linkComoChegar(event)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-nect-violet px-4 py-2 text-sm font-semibold text-nect-white transition-colors hover:bg-nect-violet/90"
              >
                <Navigation className="size-4" />
                Como chegar
              </a>
            </div>
          </div>

          <div>
            <h2 className="font-heading text-sm font-extrabold uppercase tracking-wide text-nect-gray">
              Sobre o evento
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-nect-white/90">
              {event.descricao}
            </p>

            {event.tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-nect-border px-3 py-1 text-xs text-nect-gray"
                  >
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center gap-3 border-t border-nect-border pt-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient font-heading text-xs font-bold text-nect-white">
              {iniciais(event.organizador.name)}
            </span>
            <div>
              <p className="text-xs text-nect-gray">Organizado por</p>
              <p className="text-sm font-medium text-nect-white">{event.organizador.name}</p>
            </div>
          </div>

          <EventReviews
            eventoId={event.id}
            eventoTitulo={event.titulo}
            encerrado={event.encerrado}
            podeAvaliar={event.podeAvaliar}
            minhaAvaliacao={event.minhaAvaliacao}
            onResumo={(resumo) => setEvent((atual) => (atual ? { ...atual, ...resumo } : atual))}
          />
        </div>
      </article>

      {event.meuIngresso && (
        <TicketModal
          isOpen={ingressoAberto}
          onClose={() => setIngressoAberto(false)}
          codigo={event.meuIngresso.codigoCheckin}
          checkinEm={event.meuIngresso.checkinEm}
          evento={event}
          participante={user?.name}
        />
      )}
    </div>
  )
}
