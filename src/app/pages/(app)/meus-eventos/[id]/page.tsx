'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import axios from 'axios'
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Eye,
  MapPin,
  Pencil,
  ScanLine,
  Star,
  Tag,
  Ticket,
  Trash2,
  Users,
  UsersRound,
} from 'lucide-react'
import {
  deleteEvent,
  getEventById,
  updateEvent,
  type EventDetailData,
  type EventFieldIssues,
} from '@/api/events'
import { useAuth } from '@/contexts/AuthContext'
import { OrganizerRoute } from '@/components/auth/OrganizerRoute'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import { EventForm, issuesParaErros, type EventFormValues } from '@/components/eventos/EventForm'
import { toFormValues, toPayload } from '@/components/eventos/eventFormValues'
import { ParticipantesLista } from '@/components/eventos/ParticipantesLista'
import { CheckinScanner } from '@/components/eventos/CheckinScanner'
import { EventReviews } from '@/components/eventos/EventReviews'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { useToast } from '@/components/ui/ToastProvider'
import { capaBackground } from '@/lib/capa'
import { formatarPreco } from '@/lib/formatters'
import { AbaBotao, Abas, Campo, ContadorAba, Indicador, acaoGestao } from '@/components/gestao/GestaoUI'
import { routes } from '@/lib/routes'

type LoadStatus = 'loading' | 'ready' | 'not-found' | 'forbidden' | 'error'
type Aba = 'detalhes' | 'participantes' | 'checkin' | 'avaliacoes'
const ABAS_COM_URL = ['participantes', 'checkin', 'avaliacoes'] as const

const dataLonga = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' })
const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function GestaoEventoPage() {
  return (
    <OrganizerRoute>
      {/* useSearchParams (aba/edição na URL) precisa de um Suspense acima dele. */}
      <Suspense fallback={<GestaoSkeleton />}>
        <GestaoEvento />
      </Suspense>
    </OrganizerRoute>
  )
}

function GestaoSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse px-5 pb-16 pt-10 md:pt-14">
      <div className="h-4 w-32 rounded bg-white/5" />
      <div className="mt-6 h-9 w-2/3 rounded bg-white/5" />
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 rounded-2xl bg-white/5" />
        ))}
      </div>
      <div className="mt-8 h-64 rounded-2xl bg-white/5" />
    </div>
  )
}

function VoltarParaMeusEventos() {
  return (
    <Link
      href={routes.meusEventos}
      className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
    >
      Voltar para meus eventos
    </Link>
  )
}

function GestaoEvento() {
  const params = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user } = useAuth()
  const { addToast } = useToast()

  const abaUrl = searchParams.get('aba')
  const aba: Aba = (ABAS_COM_URL as readonly string[]).includes(abaUrl ?? '') ? (abaUrl as Aba) : 'detalhes'
  const editando = aba === 'detalhes' && searchParams.get('editar') === '1'

  const [event, setEvent] = useState<EventDetailData | null>(null)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [salvando, setSalvando] = useState(false)
  const [serverErrors, setServerErrors] = useState({})
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [excluindo, setExcluindo] = useState(false)

  // Aba e modo de edição moram na URL: recarregar ou compartilhar o link mantém a tela.
  const irPara = useCallback(
    (opcoes: { aba?: Exclude<Aba, 'detalhes'>; editar?: boolean }) =>
      router.replace(routes.gestaoEvento(params.id, opcoes), { scroll: false }),
    [router, params.id],
  )

  const carregar = useCallback(async () => {
    const { data } = await getEventById(params.id)
    setEvent(data)
    return data
  }, [params.id])

  useEffect(() => {
    let active = true

    carregar()
      .then((data) => {
        if (!active) return
        // Espelha o ownershipMiddleware: a página é só do organizador dono.
        setStatus(data.organizadorId === user?.id ? 'ready' : 'forbidden')
      })
      .catch((error) => {
        if (!active) return
        setStatus(axios.isAxiosError(error) && error.response?.status === 404 ? 'not-found' : 'error')
      })

    return () => {
      active = false
    }
  }, [carregar, user?.id])

  async function salvar(values: EventFormValues) {
    setSalvando(true)
    setServerErrors({})

    try {
      await updateEvent(params.id, toPayload(values))
      await carregar()
      addToast({
        type: 'success',
        title: 'Evento atualizado!',
        description: 'As alterações já estão valendo.',
      })
      irPara({})
    } catch (error) {
      const resposta = axios.isAxiosError(error) ? error.response?.data : undefined
      setServerErrors(issuesParaErros(resposta?.issues as EventFieldIssues | undefined))
      addToast({
        type: 'error',
        title: 'Não foi possível salvar as alterações',
        description: (resposta?.message as string | undefined) ?? 'Verifique os dados e tente novamente.',
      })
    } finally {
      setSalvando(false)
    }
  }

  async function excluir() {
    if (!event) return
    setExcluindo(true)

    try {
      await deleteEvent(event.id)
      addToast({
        type: 'success',
        title: 'Evento excluído',
        description: `"${event.titulo}" foi excluído com sucesso.`,
      })
      router.push(routes.meusEventos)
    } catch {
      addToast({
        type: 'error',
        title: 'Erro ao excluir',
        description: 'Não foi possível excluir o evento. Tente novamente.',
      })
      setExcluindo(false)
      setConfirmandoExclusao(false)
    }
  }

  if (status === 'loading') return <GestaoSkeleton />

  if (status === 'not-found') {
    return (
      <EventStateMessage title="Evento não encontrado" description="O evento não existe ou foi removido.">
        <VoltarParaMeusEventos />
      </EventStateMessage>
    )
  }

  if (status === 'forbidden') {
    return (
      <EventStateMessage
        title="Acesso restrito"
        description="Somente o organizador dono deste evento pode gerenciá-lo."
      >
        <VoltarParaMeusEventos />
      </EventStateMessage>
    )
  }

  if (status === 'error' || !event) {
    return (
      <EventStateMessage title="Não foi possível carregar o evento" description="Tente novamente em instantes.">
        <VoltarParaMeusEventos />
      </EventStateMessage>
    )
  }

  const encerrado = new Date(event.dataHora).getTime() < Date.now()
  const ocupacao = event.capacidade ? Math.min(Math.round((event.inscritos / event.capacidade) * 100), 100) : null

  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-8 md:pt-14">
      <Link
        href={routes.meusEventos}
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors duration-200 hover:text-nect-white"
      >
        <ArrowLeft className="size-4" />
        Meus eventos
      </Link>

      {/* Cabeçalho */}
      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-nect-violet/20 bg-nect-violet/10 px-3 py-1 text-xs font-medium text-nect-lilac">
              {event.categoria}
            </span>
            {event.status === 'draft' ? (
              <span className="rounded-full border border-nect-coral/30 bg-nect-coral/10 px-3 py-1 text-xs font-medium text-nect-coral">
                Rascunho
              </span>
            ) : (
              <span className="rounded-full border border-nect-border bg-white/5 px-3 py-1 text-xs font-medium text-nect-white">
                Publicado
              </span>
            )}
            {encerrado && (
              <span className="rounded-full border border-nect-border px-3 py-1 text-xs font-medium text-nect-gray">
                Encerrado
              </span>
            )}
          </div>
          <h1 className="mt-3 break-words font-heading text-3xl font-extrabold leading-tight text-nect-white md:text-4xl">
            {event.titulo}
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          {!editando && (
            <button type="button" onClick={() => irPara({ editar: true })} className={acaoGestao.primaria}>
              <Pencil className="size-4" />
              Editar
            </button>
          )}
          <Link href={routes.eventos.detalhe(event.id)} className={acaoGestao.secundaria}>
            <ExternalLink className="size-4" />
            <span className="sm:hidden">Ver página</span>
            <span className="hidden sm:inline">Ver página pública</span>
          </Link>
          <button
            type="button"
            onClick={() => setConfirmandoExclusao(true)}
            className={`${acaoGestao.perigo} col-span-2 sm:col-span-1`}
          >
            <Trash2 className="size-4" />
            Excluir
          </button>
        </div>
      </div>

      {/* Números do evento */}
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Indicador icone={<Calendar className="size-4" />} rotulo="Data">
          <span className="text-base">{dataCurta.format(new Date(event.dataHora))}</span>
        </Indicador>
        <Indicador icone={<Users className="size-4" />} rotulo="Inscritos">
          {event.capacidade ? `${event.inscritos}/${event.capacidade}` : event.inscritos}
        </Indicador>
        <Indicador icone={<Ticket className="size-4" />} rotulo="Ocupação">
          {ocupacao === null ? (
            <span className="text-sm text-nect-gray">Sem limite de vagas</span>
          ) : (
            <>
              <span className="text-nect-violet">{ocupacao}%</span>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${ocupacao}%` }} />
              </div>
            </>
          )}
        </Indicador>
        <Indicador icone={<Eye className="size-4" />} rotulo="Visualizações">
          {event.contadorVisualizacoes}
        </Indicador>
      </div>

      {/* Abas */}
      <Abas rotulo="Seções do evento">
        <AbaBotao ativa={aba === 'detalhes'} onClick={() => irPara({})}>
          Detalhes
        </AbaBotao>
        <AbaBotao ativa={aba === 'participantes'} onClick={() => irPara({ aba: 'participantes' })}>
          Participantes
          <ContadorAba>{event.inscritos}</ContadorAba>
        </AbaBotao>
        {event.status === 'published' && (
          <AbaBotao ativa={aba === 'checkin'} onClick={() => irPara({ aba: 'checkin' })}>
            <ScanLine className="mr-1.5 size-4" />
            Check-in
          </AbaBotao>
        )}
        <AbaBotao ativa={aba === 'avaliacoes'} onClick={() => irPara({ aba: 'avaliacoes' })}>
          <Star className="mr-1.5 size-4" />
          Avaliações
          {event.totalAvaliacoes > 0 && <ContadorAba>{event.avaliacaoMedia?.toLocaleString('pt-BR')}</ContadorAba>}
        </AbaBotao>
      </Abas>

      <section role="tabpanel" className="mt-6">
        {aba === 'participantes' ? (
          <ParticipantesLista eventoId={event.id} eventoTitulo={event.titulo} />
        ) : aba === 'checkin' && event.status === 'published' ? (
          <CheckinScanner eventoId={event.id} encerrado={event.encerrado} />
        ) : aba === 'avaliacoes' ? (
          event.encerrado || event.totalAvaliacoes > 0 ? (
            <EventReviews
              eventoId={event.id}
              eventoTitulo={event.titulo}
              encerrado={event.encerrado}
              podeAvaliar={false}
              minhaAvaliacao={null}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-nect-border px-6 py-12 text-center text-sm text-nect-gray">
              As avaliações abrem depois que o evento acontecer. Quem participou recebe um convite para avaliar.
            </div>
          )
        ) : editando ? (
          <EventForm
            initialValues={toFormValues(event)}
            submitLabel="Salvar alterações"
            isSubmitting={salvando}
            serverErrors={serverErrors}
            onSubmit={salvar}
            onCancel={() => {
              setServerErrors({})
              irPara({})
            }}
            onInvalid={() =>
              addToast({
                type: 'error',
                title: 'Revise os campos destacados',
                description: 'Alguns campos precisam ser corrigidos antes de continuar.',
              })
            }
          />
        ) : (
          <DetalhesEvento event={event} />
        )}
      </section>

      <ConfirmModal
        isOpen={confirmandoExclusao}
        title="Excluir evento"
        description={
          <>
            Tem certeza que deseja excluir o evento <strong className="text-nect-white">{event.titulo}</strong>? As
            inscrições dele também serão removidas. Esta ação não pode ser desfeita.
          </>
        }
        confirmLabel="Sim, excluir"
        variant="danger"
        isLoading={excluindo}
        onConfirm={excluir}
        onCancel={() => setConfirmandoExclusao(false)}
      />
    </div>
  )
}

function DetalhesEvento({ event }: { event: EventDetailData }) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70 md:col-span-2">
        <div className="aspect-[2/1] bg-cover bg-center" style={{ backgroundImage: capaBackground(event.imagemCapa) }} />
        <div className="p-5 md:p-6">
          <h2 className="font-heading text-sm font-extrabold uppercase tracking-wide text-nect-gray">Sobre o evento</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-nect-white/90">{event.descricao}</p>

          {event.tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {event.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-nect-border px-3 py-1 text-xs text-nect-gray">
                  #{tag}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <dl className="h-fit space-y-5 rounded-2xl border border-nect-border bg-nect-card/70 p-5 md:p-6">
        <Campo rotulo="Data e horário">{dataLonga.format(new Date(event.dataHora))}</Campo>
        <Campo rotulo="Local">
          <span className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-nect-violet" />
            <span>
              {event.local}
              {event.endereco && <span className="block text-xs text-nect-gray">{event.endereco}</span>}
            </span>
          </span>
        </Campo>
        <Campo rotulo="Ingresso">
          <span className={event.gratuito ? 'font-semibold text-nect-coral' : undefined}>
            {event.gratuito || event.preco === null ? 'Gratuito' : formatarPreco(event.preco)}
          </span>
        </Campo>
        <Campo rotulo="Capacidade">
          {event.capacidade === null
            ? 'Sem limite de vagas'
            : `${event.capacidade} vagas · ${event.vagasRestantes} restantes`}
          {event.listaDeEspera > 0 && (
            <span className="mt-0.5 block text-xs text-nect-lilac">
              {event.listaDeEspera} {event.listaDeEspera === 1 ? 'pessoa' : 'pessoas'} na lista de espera
            </span>
          )}
        </Campo>
        <Campo rotulo="Comunidade">
          {event.comunidade ? (
            <Link
              href={routes.comunidades.detalhe(event.comunidade.id)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-nect-lilac"
            >
              <UsersRound className="size-4 shrink-0 text-nect-violet" />
              <span className="underline decoration-nect-lilac/40 underline-offset-4 transition-colors duration-200 hover:decoration-nect-lilac">
                {event.comunidade.nome}
              </span>
            </Link>
          ) : (
            <span className="text-nect-gray">Nenhuma</span>
          )}
        </Campo>
        <Campo rotulo="Categoria">
          <span className="flex items-center gap-1.5">
            <Tag className="size-4 text-nect-violet" />
            {event.categoria}
          </span>
        </Campo>
        <Campo rotulo="Visibilidade">
          {event.status === 'draft' ? 'Rascunho, visível só para você' : 'Publicado na listagem'}
        </Campo>
      </dl>
    </div>
  )
}
