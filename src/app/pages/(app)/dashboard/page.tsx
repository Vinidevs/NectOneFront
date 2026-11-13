'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarClock,
  CalendarPlus,
  Eye,
  MousePointerClick,
  ScanLine,
  Star,
  Ticket,
  UserCheck,
  UsersRound,
} from 'lucide-react'
import { OrganizerRoute } from '@/components/auth/OrganizerRoute'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { StarDisplay } from '@/components/ui/StarRating'
import { GraficoInscricoesPorDia, GraficoInscritosPorEvento } from '@/components/dashboard/Graficos'
import { getDashboard, type DashboardData, type DashboardEvento, type JanelaDashboard } from '@/api/dashboard'
import { useAuth } from '@/contexts/AuthContext'
import { capaBackground } from '@/lib/capa'
import { tempoRelativo } from '@/components/notificacoes/NotificationItem'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils'

const numero = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })
const dataTabela = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
const dataProximo = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })

export default function DashboardPage() {
  return (
    <OrganizerRoute>
      <Dashboard />
    </OrganizerRoute>
  )
}

function Dashboard() {
  const { user } = useAuth()
  const [janela, setJanela] = useState<JanelaDashboard>(30)
  const [dados, setDados] = useState<DashboardData | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [atualizandoSerie, setAtualizandoSerie] = useState(false)

  useEffect(() => {
    let ativo = true
    setAtualizandoSerie(true)
    getDashboard(janela)
      .then(({ data }) => {
        if (!ativo) return
        setDados(data)
        setStatus('ready')
      })
      .catch(() => ativo && setStatus((atual) => (atual === 'ready' ? atual : 'error')))
      .finally(() => ativo && setAtualizandoSerie(false))
    return () => {
      ativo = false
    }
  }, [janela])

  if (status === 'loading') return <DashboardSkeleton />

  if (status === 'error' || !dados) {
    return (
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 text-center md:pt-14">
        <p className="font-heading text-lg font-extrabold">Não foi possível carregar o painel</p>
        <p className="mt-1 text-sm text-nect-gray">Tente novamente em instantes.</p>
      </div>
    )
  }

  const { totais, proximoEvento, eventos } = dados
  const primeiroNome = user?.name.split(' ')[0]
  // Barras só para quem tem inscrição: uma fileira de zeros só ocupa espaço.
  const comInscritos = [...eventos]
    .filter((e) => e.inscritos > 0)
    .sort((a, b) => b.inscritos - a.inscritos)
    .slice(0, 8)

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:pt-14">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm text-nect-gray">Olá, {primeiroNome}</p>
          <h1 className="font-heading text-3xl font-extrabold md:text-4xl">
            Seu <span className="text-nect-violet">painel</span>
          </h1>
          <p className="mt-1 text-sm text-nect-gray">Como seus eventos estão performando, em números reais.</p>
        </div>
        <Link
          href={routes.eventos.criar}
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform hover:-translate-y-px md:self-auto"
        >
          <CalendarPlus className="size-4" />
          Criar evento
        </Link>
      </div>

      {totais.eventos === 0 ? (
        <div className="mt-10 rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-nect-border bg-nect-bg text-nect-violet">
            <CalendarClock className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-extrabold text-nect-white">Seu painel começa no primeiro evento</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-nect-gray">
            Crie um evento e acompanhe aqui inscrições, visualizações, presença e avaliações.
          </p>
        </div>
      ) : (
        <>
          {/* Números principais */}
          <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-5" aria-label="Resumo">
            <Kpi icone={<Ticket className="size-4" />} rotulo="Inscritos" valor={numero.format(totais.inscritos)} detalhe={`em ${totais.publicados} ${totais.publicados === 1 ? 'evento publicado' : 'eventos publicados'}`} destaque />
            <Kpi icone={<Eye className="size-4" />} rotulo="Visualizações" valor={numero.format(totais.visualizacoes)} detalhe="nas páginas dos eventos" />
            <Kpi
              icone={<MousePointerClick className="size-4" />}
              rotulo="Conversão"
              valor={totais.taxaConversao === null ? '–' : `${totais.taxaConversao}%`}
              detalhe="visualizações que viraram inscrição"
            />
            <Kpi
              icone={<UserCheck className="size-4" />}
              rotulo="Presença"
              valor={totais.taxaPresenca === null ? '–' : `${totais.taxaPresenca}%`}
              detalhe={totais.realizados ? `${totais.checkins} check-ins em eventos realizados` : 'aparece depois do 1º evento'}
            />
            <Kpi
              icone={<Star className="size-4" />}
              rotulo="Avaliação média"
              valor={totais.avaliacaoMedia === null ? '–' : totais.avaliacaoMedia.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}
              detalhe={totais.totalAvaliacoes ? `${totais.totalAvaliacoes} ${totais.totalAvaliacoes === 1 ? 'avaliação' : 'avaliações'}` : 'nenhuma avaliação ainda'}
              className="col-span-2 lg:col-span-1"
            >
              {totais.avaliacaoMedia !== null && <StarDisplay value={totais.avaliacaoMedia} size="xs" className="mt-1" />}
            </Kpi>
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {/* Inscrições por dia */}
            <section className="flex min-w-0 flex-col rounded-2xl border border-nect-border bg-nect-card/70 p-5 md:p-6 lg:col-span-2">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-heading text-base font-extrabold text-nect-white">Inscrições por dia</h2>
                  <p className="text-xs text-nect-gray">
                    {dados.inscricoesPorDia.reduce((t, p) => t + p.total, 0)} nos últimos {janela} dias
                  </p>
                </div>
                <SegmentedControl
                  className="sm:w-56"
                  value={String(janela)}
                  onChange={(v) => setJanela(Number(v) as JanelaDashboard)}
                  options={[
                    { value: '7', label: '7 dias' },
                    { value: '30', label: '30 dias' },
                    { value: '90', label: '90 dias' },
                  ]}
                />
              </div>
              <div className={cn('mt-8 flex-1 transition-opacity', atualizandoSerie && 'opacity-50')}>
                <GraficoInscricoesPorDia serie={dados.inscricoesPorDia} />
              </div>
            </section>

            {/* Próximo evento */}
            <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70">
              {proximoEvento ? (
                <ProximoEvento evento={proximoEvento} />
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                  <CalendarClock className="size-6 text-nect-gray" />
                  <p className="mt-3 font-heading font-extrabold text-nect-white">Nenhum evento à vista</p>
                  <p className="mt-1 text-sm text-nect-gray">Publique um novo evento para receber inscrições.</p>
                </div>
              )}
              <div className="grid grid-cols-2 border-t border-nect-border text-center">
                <Link href={routes.minhasComunidades} className="cursor-pointer border-r border-nect-border px-3 py-3.5 transition-colors hover:bg-white/[0.03]">
                  <p className="font-heading text-lg font-extrabold text-nect-white">{totais.comunidades}</p>
                  <p className="text-xs text-nect-gray">{totais.comunidades === 1 ? 'comunidade' : 'comunidades'}</p>
                </Link>
                <div className="px-3 py-3.5">
                  <p className="flex items-center justify-center gap-1 font-heading text-lg font-extrabold text-nect-white">
                    <UsersRound className="size-4 text-nect-violet" />
                    {numero.format(totais.seguidores)}
                  </p>
                  <p className="text-xs text-nect-gray">{totais.seguidores === 1 ? 'seguidor' : 'seguidores'}</p>
                </div>
              </div>
            </section>
          </div>

          {/* Inscritos por evento */}
          <section className="mt-6 rounded-2xl border border-nect-border bg-nect-card/70 p-5 md:p-6">
            <h2 className="font-heading text-base font-extrabold text-nect-white">Inscritos por evento</h2>
            <p className="text-xs text-nect-gray">
              {comInscritos.length
                ? `${comInscritos.length === 1 ? 'O evento' : `Os ${comInscritos.length} eventos`} com mais inscrições`
                : 'Nenhum evento recebeu inscrições ainda'}
            </p>
            {comInscritos.length > 0 && (
              <div className="mt-6">
                <GraficoInscritosPorEvento
                  eventos={comInscritos.map((e) => ({ ...e, href: routes.gestaoEvento(e.id, { aba: 'participantes' }) }))}
                />
              </div>
            )}
          </section>

          <TabelaEventos eventos={eventos} />
        </>
      )}
    </div>
  )
}

function Kpi({
  icone,
  rotulo,
  valor,
  detalhe,
  destaque,
  className,
  children,
}: {
  icone: React.ReactNode
  rotulo: string
  valor: string
  detalhe: string
  destaque?: boolean
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'relative min-w-0 overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70 p-4 md:p-5',
        destaque && 'border-nect-violet/40',
        className,
      )}
    >
      {destaque && <span className="absolute inset-x-0 top-0 h-0.5 bg-brand-gradient" />}
      <p className="flex items-center gap-1.5 text-xs text-nect-gray">
        <span className="text-nect-violet">{icone}</span>
        {rotulo}
      </p>
      <p className="mt-2 font-heading text-3xl font-extrabold leading-none text-nect-white">{valor}</p>
      {children}
      <p className="mt-2 text-xs leading-snug text-nect-gray">{detalhe}</p>
    </div>
  )
}

function ProximoEvento({ evento }: { evento: DashboardEvento }) {
  return (
    <>
      <div className="aspect-[2/1] bg-cover bg-center" style={{ backgroundImage: capaBackground(evento.imagemCapa) }} />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-nect-coral">Próximo evento · {tempoRelativo(evento.dataHora)}</p>
        <h2 className="mt-1 line-clamp-2 font-heading text-lg font-extrabold leading-snug text-nect-white">{evento.titulo}</h2>
        <p className="mt-0.5 text-xs text-nect-gray first-letter:uppercase">{dataProximo.format(new Date(evento.dataHora))}</p>

        <div className="mt-4">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-nect-gray">Inscritos</span>
            <span className="font-semibold tabular-nums text-nect-white">
              {evento.inscritos}
              {evento.capacidade ? ` / ${evento.capacidade}` : ''}
            </span>
          </div>
          {evento.ocupacao !== null && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
              <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${evento.ocupacao}%` }} />
            </div>
          )}
        </div>

        <div className="mt-auto flex gap-2 pt-5">
          <Link
            href={routes.gestaoEvento(evento.id, { aba: 'checkin' })}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand-gradient px-3 py-2 text-xs font-semibold text-nect-white"
          >
            <ScanLine className="size-3.5" />
            Check-in
          </Link>
          <Link
            href={routes.gestaoEvento(evento.id)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-nect-border bg-white/5 px-3 py-2 text-xs font-semibold text-nect-white transition-colors hover:bg-white/10"
          >
            Gerenciar
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </>
  )
}

function StatusEvento({ evento }: { evento: DashboardEvento }) {
  if (evento.status === 'draft') {
    return <span className="rounded-full border border-nect-coral/30 bg-nect-coral/10 px-2.5 py-0.5 text-xs font-medium text-nect-coral">Rascunho</span>
  }
  if (evento.realizado) {
    return <span className="rounded-full border border-nect-border px-2.5 py-0.5 text-xs font-medium text-nect-gray">Realizado</span>
  }
  return <span className="rounded-full border border-nect-violet/30 bg-nect-violet/10 px-2.5 py-0.5 text-xs font-medium text-nect-lilac">Publicado</span>
}

/** Tabela completa: também é a "visão em tabela" dos gráficos acima. */
function TabelaEventos({ eventos }: { eventos: DashboardEvento[] }) {
  return (
    <section className="mt-6">
      <h2 className="font-heading text-base font-extrabold text-nect-white">Desempenho por evento</h2>

      {/* Celular: cards */}
      <ul className="mt-4 space-y-3 md:hidden">
        {eventos.map((e) => (
          <li key={e.id}>
            <Link href={routes.gestaoEvento(e.id)} className="block cursor-pointer rounded-2xl border border-nect-border bg-nect-card/70 p-4 transition-colors hover:border-nect-violet">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold leading-snug text-nect-white">{e.titulo}</p>
                <StatusEvento evento={e} />
              </div>
              <p className="mt-0.5 text-xs text-nect-gray">{dataTabela.format(new Date(e.dataHora))}</p>
              <dl className="mt-3 grid grid-cols-4 gap-2 text-center">
                {[
                  ['Inscritos', e.inscritos],
                  ['Views', numero.format(e.visualizacoes)],
                  ['Presença', e.taxaPresenca === null ? '–' : `${e.taxaPresenca}%`],
                  ['Nota', e.avaliacaoMedia === null ? '–' : e.avaliacaoMedia.toLocaleString('pt-BR')],
                ].map(([rotulo, valor]) => (
                  <div key={rotulo} className="rounded-xl bg-nect-bg/60 py-2">
                    <dt className="text-[10px] uppercase tracking-wide text-nect-gray">{rotulo}</dt>
                    <dd className="mt-0.5 text-sm font-semibold tabular-nums text-nect-white">{valor}</dd>
                  </div>
                ))}
              </dl>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-nect-border bg-nect-card/70 md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-nect-border bg-nect-bg/60 text-xs uppercase tracking-wide text-nect-gray">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Evento</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 text-right font-semibold">Inscritos</th>
              <th className="px-5 py-3.5 text-right font-semibold">Ocupação</th>
              <th className="px-5 py-3.5 text-right font-semibold">Visualizações</th>
              <th className="px-5 py-3.5 text-right font-semibold">Presença</th>
              <th className="px-5 py-3.5 text-right font-semibold">Avaliação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-nect-border">
            {eventos.map((e) => (
              <tr key={e.id} className="transition-colors hover:bg-white/[0.03]">
                <td className="max-w-72 px-5 py-3.5">
                  <Link
                    href={routes.gestaoEvento(e.id)}
                    className="cursor-pointer font-semibold text-nect-white underline decoration-nect-lilac/30 underline-offset-4 transition-colors hover:decoration-nect-lilac"
                  >
                    {e.titulo}
                  </Link>
                  <p className="text-xs text-nect-gray">{dataTabela.format(new Date(e.dataHora))}</p>
                </td>
                <td className="px-5 py-3.5">
                  <StatusEvento evento={e} />
                </td>
                <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-nect-white">{e.inscritos}</td>
                <td className="px-5 py-3.5 text-right tabular-nums text-nect-gray">{e.ocupacao === null ? 'sem limite' : `${e.ocupacao}%`}</td>
                <td className="px-5 py-3.5 text-right tabular-nums text-nect-gray">{e.visualizacoes}</td>
                <td className="px-5 py-3.5 text-right tabular-nums text-nect-gray">
                  {e.taxaPresenca === null ? '–' : `${e.taxaPresenca}% (${e.checkins})`}
                </td>
                <td className="px-5 py-3.5 text-right tabular-nums text-nect-gray">
                  {e.avaliacaoMedia === null ? (
                    '–'
                  ) : (
                    <span className="inline-flex items-center gap-1 text-nect-white">
                      <Star className="size-3.5 text-nect-coral" fill="currentColor" strokeWidth={0} />
                      {e.avaliacaoMedia.toLocaleString('pt-BR')}
                      <span className="text-nect-gray">({e.totalAvaliacoes})</span>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-5 pb-16 pt-10 md:pt-14">
      <div className="h-4 w-24 rounded bg-white/5" />
      <div className="mt-2 h-9 w-56 rounded bg-white/5" />
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-white/5" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="h-72 rounded-2xl bg-white/5 lg:col-span-2" />
        <div className="h-72 rounded-2xl bg-white/5" />
      </div>
    </div>
  )
}
