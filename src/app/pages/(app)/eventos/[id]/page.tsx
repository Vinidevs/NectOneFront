'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { ArrowLeft, Calendar, Eye, MapPin, Navigation, Pencil, QrCode, Users, UsersRound } from 'lucide-react'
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

const dataDetalhe = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })

function DetalheSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-5 pb-16 pt-6 md:pt-10">
      <div className="h-4 w-36 rounded bg-white/5" />
      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          <div className="aspect-[2/1] w-full rounded-3xl bg-white/5" />
          <div className="mt-6 h-6 w-24 rounded-full bg-white/5" />
          <div className="mt-3 h-10 w-2/3 rounded bg-white/5" />
        </div>
        <div className="h-96 rounded-3xl bg-white/5" />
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
  const ehOrganizadorDono = user?.id === event.organizadorId
  const temMapa = event.latitude !== null && event.longitude !== null
  const distancia =
    temMapa && coordenadas ? distanciaEntre(coordenadas, { lat: event.latitude!, lng: event.longitude! }) : null
  const selos = selosDoEvento(event)
  const ocupacao = event.capacidade ? Math.min(Math.round((event.inscritos / event.capacidade) * 100), 100) : null
  const preco = event.gratuito || event.preco === null ? 'Gratuito' : formatarPreco(event.preco)

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-6 md:pt-10">
      <Link
        href={routes.eventos.lista}
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors duration-200 hover:text-nect-white"
      >
        <ArrowLeft className="size-4" />
        Voltar para eventos
      </Link>

      {/* Celular: capa, caixa do ingresso, conteúdo. Desktop: a caixa fica fixa à direita. */}
      <div className="mt-5 grid gap-8 [grid-template-areas:'capa'_'ingresso'_'conteudo'] lg:grid-cols-[minmax(0,1fr)_22rem] lg:[grid-template-areas:'capa_ingresso'_'conteudo_ingresso']">
        <div className="min-w-0 [grid-area:capa]">
          <div
            className="relative aspect-[2/1] overflow-hidden rounded-3xl border border-nect-border bg-cover bg-center shadow-[0_30px_80px_-40px_rgba(108,77,246,.6)]"
            style={{ backgroundImage: capaBackground(event.imagemCapa) }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-nect-bg/70 via-transparent to-transparent" />
            {selos.length > 0 && (
              <div className="absolute bottom-4 left-4 flex flex-wrap gap-1.5">
                {selos.map((selo) => (
                  <SeloEvento key={selo.tipo} selo={selo} />
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-nect-violet/20 bg-nect-violet/10 px-3 py-1 text-xs font-medium text-nect-lilac">
              {event.categoria}
            </span>
            {event.status === 'draft' && (
              <span className="rounded-full border border-nect-coral/30 bg-nect-coral/10 px-3 py-1 text-xs font-medium text-nect-coral">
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

          <h1 className="mt-3 font-heading text-3xl font-extrabold leading-[1.1] tracking-tight text-nect-white md:text-[2.6rem]">
            {event.titulo}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-nect-gray">
            {event.avaliacaoMedia !== null && (
              <a href="#avaliacoes" className="inline-flex cursor-pointer items-center gap-2 transition-colors hover:text-nect-white">
                <StarDisplay value={event.avaliacaoMedia} />
                <span className="font-semibold text-nect-white">
                  {event.avaliacaoMedia.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}
                </span>
                <span>({event.totalAvaliacoes})</span>
              </a>
            )}
            {event.comunidade && (
              <span className="inline-flex items-center gap-1.5">
                <UsersRound className="size-4 text-nect-violet" />
                <Link
                  href={routes.comunidades.detalhe(event.comunidade.id)}
                  className="cursor-pointer font-semibold text-nect-lilac underline decoration-nect-lilac/40 underline-offset-4 transition-colors hover:decoration-nect-lilac"
                >
                  {event.comunidade.nome}
                </Link>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Eye className="size-4" />
              {event.contadorVisualizacoes} {event.contadorVisualizacoes === 1 ? 'visualização' : 'visualizações'}
            </span>
          </div>
        </div>

        {/* Caixa do ingresso */}
        <aside className="[grid-area:ingresso]">
          <div className="space-y-5 rounded-3xl border border-nect-border bg-nect-card/80 p-5 shadow-[0_24px_60px_-40px_rgba(0,0,0,1)] backdrop-blur-xl lg:sticky lg:top-8">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-nect-gray">Ingresso</p>
                <p className={`mt-1 font-heading text-3xl font-extrabold ${preco === 'Gratuito' ? 'text-nect-coral' : 'text-nect-white'}`}>
                  {preco}
                </p>
              </div>
              <div className="text-right">
                <p className="font-heading text-2xl font-extrabold leading-none text-nect-white">{dataObj.getDate()}</p>
                <p className="mt-1 text-xs uppercase tracking-wider text-nect-gray">
                  {dataObj.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                </p>
              </div>
            </div>

            <dl className="space-y-3 border-y border-nect-border py-4 text-sm">
              <div className="flex items-start gap-3">
                <dt className="sr-only">Quando</dt>
                <Calendar className="mt-0.5 size-4 shrink-0 text-nect-violet" />
                <dd className="text-nect-white first-letter:uppercase">{dataDetalhe.format(dataObj)}</dd>
              </div>
              <div className="flex items-start gap-3">
                <dt className="sr-only">Onde</dt>
                <MapPin className="mt-0.5 size-4 shrink-0 text-nect-violet" />
                <dd className="text-nect-white">
                  {event.local}
                  {distancia !== null && <span className="font-semibold text-nect-lilac"> · a {formatarDistancia(distancia)}</span>}
                  {event.endereco && <span className="block text-xs text-nect-gray">{event.endereco}</span>}
                </dd>
              </div>
              <div className="flex items-start gap-3">
                <dt className="sr-only">Vagas</dt>
                <Users className="mt-0.5 size-4 shrink-0 text-nect-violet" />
                <dd className="flex-1 text-nect-white">
                  {event.capacidade === null ? (
                    <>
                      {event.inscritos} {event.inscritos === 1 ? 'inscrito' : 'inscritos'}
                      <span className="text-nect-gray"> · sem limite de vagas</span>
                    </>
                  ) : event.vagasRestantes === 0 ? (
                    <>Esgotado · {event.capacidade} vagas</>
                  ) : (
                    <>
                      {event.vagasRestantes} de {event.capacidade} vagas livres
                    </>
                  )}
                  {ocupacao !== null && (
                    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/5">
                      <span className="block h-full rounded-full bg-brand-gradient" style={{ width: `${ocupacao}%` }} />
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            <div className="cta-bloco flex flex-col gap-3">
              <EventRegistrationButton
                event={event}
                onChange={(resumo) => setEvent((atual) => (atual ? { ...atual, ...resumo } : atual))}
              />
              {event.meuIngresso && !event.encerrado && (
                <button
                  type="button"
                  onClick={() => setIngressoAberto(true)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0"
                >
                  <QrCode className="size-4" />
                  Ver meu ingresso
                </button>
              )}
            </div>

            <EventShareActions evento={event} bloco />
          </div>
        </aside>

        {/* Conteúdo */}
        <div className="min-w-0 space-y-8 [grid-area:conteudo]">
          <section>
            <h2 className="font-heading text-lg font-extrabold text-nect-white">Sobre o evento</h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-nect-white/85">{event.descricao}</p>
            {event.tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <li key={tag} className="rounded-full border border-nect-border bg-white/[0.03] px-3 py-1 text-xs text-nect-gray">
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="font-heading text-lg font-extrabold text-nect-white">Onde fica</h2>
            <div className="mt-3 overflow-hidden rounded-3xl border border-nect-border">
              {temMapa && (
                <div className="relative h-60 md:h-72">
                  <MapaPonto ponto={{ lat: event.latitude!, lng: event.longitude! }} voce={coordenadas} />
                </div>
              )}
              <div className="flex flex-col gap-3 bg-nect-card/70 p-4 sm:flex-row sm:items-center sm:justify-between">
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
          </section>

          <section className="flex items-center gap-4 rounded-3xl border border-nect-border bg-nect-card/60 p-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-gradient font-heading text-sm font-bold text-nect-white">
              {iniciais(event.organizador.name)}
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-nect-gray">Organizado por</p>
              <p className="truncate font-heading text-base font-bold text-nect-white">{event.organizador.name}</p>
            </div>
          </section>

          <EventReviews
            eventoId={event.id}
            eventoTitulo={event.titulo}
            encerrado={event.encerrado}
            podeAvaliar={event.podeAvaliar}
            minhaAvaliacao={event.minhaAvaliacao}
            onResumo={(resumo) => setEvent((atual) => (atual ? { ...atual, ...resumo } : atual))}
          />
        </div>
      </div>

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
