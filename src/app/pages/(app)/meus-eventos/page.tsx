'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { CalendarCheck, ChevronRight, Eye, Filter, LayoutDashboard, MapPin, Plus, Star, Users } from 'lucide-react'
import { listMyEvents, type EventData } from '@/api/events'
import { useToast } from '@/components/ui/ToastProvider'
import { OrganizerRoute } from '@/components/auth/OrganizerRoute'
import { Dropdown } from '@/components/ui/Dropdown'
import { Destaque, PageHeader } from '@/components/ui/PageHeader'
import { capaBackground } from '@/lib/capa'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils'

type Filtro = 'todos' | 'proximos' | 'realizados' | 'rascunhos'

const dataCard = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

function SkeletonCard() {
  return (
    <div className="flex animate-pulse gap-4 rounded-3xl border border-nect-border bg-nect-card/70 p-3">
      <div className="aspect-[2/1] w-40 shrink-0 rounded-2xl bg-white/5 sm:w-52" />
      <div className="flex-1 space-y-3 py-2">
        <div className="h-3 w-24 rounded bg-white/5" />
        <div className="h-5 w-2/3 rounded bg-white/5" />
        <div className="h-3 w-1/3 rounded bg-white/5" />
      </div>
    </div>
  )
}

export default function MeusEventosPage() {
  return (
    <OrganizerRoute>
      <MeusEventos />
    </OrganizerRoute>
  )
}

function situacao(evento: EventData, agora: number) {
  if (evento.status === 'draft') return 'rascunho' as const
  return new Date(evento.dataHora).getTime() < agora ? ('realizado' as const) : ('proximo' as const)
}

function MeusEventos() {
  const { addToast } = useToast()

  const [eventos, setEventos] = useState<EventData[]>([])
  const [carregando, setCarregando] = useState(true)
  const [filtro, setFiltro] = useState<Filtro>('todos')

  const fetchMeusEventos = useCallback(async () => {
    setCarregando(true)
    try {
      const { data } = await listMyEvents({ page: 1, pageSize: 100 })
      setEventos(data.data)
    } catch {
      // 401 é tratado pelo interceptor + AuthContext (desloga e redireciona).
      addToast({
        type: 'error',
        title: 'Erro ao carregar eventos',
        description: 'Não foi possível buscar os seus eventos. Tente novamente.',
      })
    } finally {
      setCarregando(false)
    }
  }, [addToast])

  useEffect(() => {
    fetchMeusEventos()
  }, [fetchMeusEventos])

  // Próximos primeiro (do mais perto ao mais longe), depois rascunhos e por fim os realizados (mais recente primeiro).
  const { visiveis, contagem } = useMemo(() => {
    const agora = Date.now()
    const ordem = { proximo: 0, rascunho: 1, realizado: 2 }
    const ordenados = [...eventos].sort((a, b) => {
      const sa = situacao(a, agora)
      const sb = situacao(b, agora)
      if (sa !== sb) return ordem[sa] - ordem[sb]
      const diff = new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime()
      return sa === 'realizado' ? -diff : diff
    })
    const contagem = { proximos: 0, realizados: 0, rascunhos: 0 }
    for (const e of eventos) {
      const s = situacao(e, agora)
      if (s === 'proximo') contagem.proximos++
      else if (s === 'realizado') contagem.realizados++
      else contagem.rascunhos++
    }
    const alvo = { todos: null, proximos: 'proximo', realizados: 'realizado', rascunhos: 'rascunho' }[filtro]
    return { visiveis: alvo ? ordenados.filter((e) => situacao(e, agora) === alvo) : ordenados, contagem }
  }, [eventos, filtro])

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:pt-14">
      <PageHeader
        eyebrow={{ icone: CalendarCheck, texto: 'Organizador' }}
        titulo={
          <>
            Meus <Destaque>eventos</Destaque>
          </>
        }
        descricao="Acompanhe inscrições, check-in e avaliações de cada evento que você organiza."
        acoes={
          <>
            <Link
              href={routes.dashboard}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-nect-border bg-white/5 px-5 py-3 text-sm font-semibold text-nect-white transition-colors duration-200 hover:bg-white/10"
            >
              <LayoutDashboard className="size-4" />
              Ver painel
            </Link>
            <Link
              href={routes.eventos.criar}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0"
            >
              <Plus className="size-4" />
              Criar evento
            </Link>
          </>
        }
      />

      <section className="mt-10">
        {!carregando && eventos.length > 0 && (
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm text-nect-gray">
              {visiveis.length} {visiveis.length === 1 ? 'evento' : 'eventos'}
            </p>
            <Dropdown
              className="w-52"
              rotulo="Mostrar"
              icone={Filter}
              valor={filtro}
              padrao="todos"
              onChange={setFiltro}
              opcoes={[
                { valor: 'todos', rotulo: `Todos (${eventos.length})` },
                { valor: 'proximos', rotulo: `Próximos (${contagem.proximos})` },
                { valor: 'rascunhos', rotulo: `Rascunhos (${contagem.rascunhos})` },
                { valor: 'realizados', rotulo: `Realizados (${contagem.realizados})` },
              ]}
            />
          </div>
        )}

        {carregando ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : eventos.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-nect-border px-6 py-20 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-nect-border bg-nect-card text-nect-violet">
              <CalendarCheck className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-extrabold text-nect-white">Você ainda não criou nenhum evento</p>
            <p className="mt-1 text-sm text-nect-gray">Crie o primeiro e acompanhe tudo por aqui.</p>
            <Link
              href={routes.eventos.criar}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-nect-white"
            >
              <Plus className="size-4" />
              Criar meu primeiro evento
            </Link>
          </div>
        ) : visiveis.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-nect-border px-6 py-12 text-center text-sm text-nect-gray">
            Nenhum evento nesta seleção.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {visiveis.map((evento) => (
              <CardGestao key={evento.id} evento={evento} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function CardGestao({ evento }: { evento: EventData }) {
  const s = situacao(evento, Date.now())
  const inscritos = evento.inscritos ?? 0
  const ocupacao = evento.capacidade ? Math.min(Math.round((inscritos / evento.capacidade) * 100), 100) : null

  return (
    <Link
      href={routes.gestaoEvento(evento.id)}
      className={cn(
        'group flex cursor-pointer gap-4 rounded-3xl border border-nect-border bg-nect-card/70 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-nect-violet/60 hover:shadow-[0_24px_50px_-30px_rgba(108,77,246,.6)]',
        s === 'realizado' && 'opacity-85',
      )}
    >
      <div
        className="relative aspect-[2/1] w-32 shrink-0 self-start overflow-hidden rounded-2xl bg-cover bg-center sm:w-48"
        style={{ backgroundImage: capaBackground(evento.imagemCapa) }}
      >
        <span
          className={cn(
            'absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold backdrop-blur',
            s === 'rascunho' && 'bg-nect-coral/90 text-nect-white',
            s === 'proximo' && 'bg-nect-bg/80 text-nect-lilac',
            s === 'realizado' && 'bg-nect-bg/80 text-nect-gray',
          )}
        >
          {s === 'rascunho' ? 'Rascunho' : s === 'proximo' ? 'Publicado' : 'Realizado'}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col py-1">
        <p className="text-xs font-medium text-nect-lilac first-letter:uppercase">{dataCard.format(new Date(evento.dataHora))}</p>
        <h3 className="mt-1 line-clamp-2 font-heading text-base font-extrabold leading-snug text-nect-white sm:text-lg">
          {evento.titulo}
        </h3>
        <p className="mt-1 flex items-center gap-1 truncate text-xs text-nect-gray">
          <MapPin className="size-3.5 shrink-0" />
          {evento.local}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-xs text-nect-gray">
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5 text-nect-violet" />
            <strong className="font-semibold text-nect-white">{inscritos}</strong>
            {evento.capacidade ? `/${evento.capacidade}` : ''}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye className="size-3.5 text-nect-violet" />
            {evento.contadorVisualizacoes}
          </span>
          {evento.avaliacaoMedia != null && (
            <span className="inline-flex items-center gap-1">
              <Star className="size-3.5 text-nect-coral" fill="currentColor" strokeWidth={0} />
              <strong className="font-semibold text-nect-white">{evento.avaliacaoMedia.toLocaleString('pt-BR')}</strong>
            </span>
          )}
          <ChevronRight className="ml-auto size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-nect-lilac" />
        </div>
        {ocupacao !== null && (
          <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/5">
            <span className="block h-full rounded-full bg-brand-gradient" style={{ width: `${ocupacao}%` }} />
          </span>
        )}
      </div>
    </Link>
  )
}
