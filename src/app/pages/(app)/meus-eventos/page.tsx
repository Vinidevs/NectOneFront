'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ChevronRight, LayoutDashboard, Plus, Star, Users } from 'lucide-react'
import { listMyEvents, type EventData } from '@/api/events'
import { useToast } from '@/components/ui/ToastProvider'
import { OrganizerRoute } from '@/components/auth/OrganizerRoute'
import { routes } from '@/lib/routes'

function SkeletonRow() {
  return (
    <div className="animate-pulse rounded-2xl border border-nect-border bg-nect-card/70 p-5">
      <div className="h-3 w-24 rounded bg-white/5" />
      <div className="mt-3 h-5 w-2/3 rounded bg-white/5" />
      <div className="mt-2 h-3 w-1/3 rounded bg-white/5" />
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

function MeusEventos() {
  const { addToast } = useToast()

  const [eventos, setEventos] = useState<EventData[]>([])
  const [carregando, setCarregando] = useState(true)

  const fetchMeusEventos = useCallback(async () => {
    setCarregando(true)
    try {
      const { data } = await listMyEvents({ page: 1, pageSize: 50 })
      setEventos(data.data)
    } catch {
      // 401 é tratado automaticamente pelo interceptor + AuthContext (desloga e redireciona).
      // Qualquer outro erro (rede, 500) cai aqui:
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

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:pt-14">

      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-extrabold md:text-4xl">
            Meus <span className="text-nect-violet">Eventos</span>
          </h1>
          <p className="mt-1 text-sm text-nect-gray">
            Gerencie os eventos criados por você na plataforma NectOne.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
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
            Criar novo evento
          </Link>
        </div>
      </div>

      {/* Lista de Eventos */}
      <section className="mt-10">
        {carregando ? (
          <div className="grid gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </div>
        ) : eventos.length > 0 ? (
          <div className="grid gap-4">
            {eventos.map((evento) => (
              <Link
                key={evento.id}
                href={routes.gestaoEvento(evento.id)}
                className="group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-nect-border bg-nect-card/70 p-5 transition-colors duration-200 hover:border-nect-violet/50"
              >
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-nect-violet/20 bg-nect-violet/10 px-2.5 py-0.5 text-xs font-medium text-nect-lilac">
                      {evento.categoria}
                    </span>
                    {evento.status === 'draft' && (
                      <span className="rounded-full border border-nect-coral/30 bg-nect-coral/10 px-2.5 py-0.5 text-xs font-medium text-nect-coral">
                        Rascunho
                      </span>
                    )}
                    <span className="text-xs text-nect-gray">• {evento.local}</span>
                  </div>
                  <h3 className="truncate font-heading text-lg font-extrabold text-nect-white">{evento.titulo}</h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-nect-gray">
                    <span>
                      {new Date(evento.dataHora).toLocaleDateString('pt-BR')} às{' '}
                      {new Date(evento.dataHora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="size-3.5" />
                      {evento.inscritos ?? 0}
                      {evento.capacidade ? `/${evento.capacidade}` : ''} inscritos
                    </span>
                    {evento.avaliacaoMedia != null && (
                      <span className="inline-flex items-center gap-1">
                        <Star className="size-3.5 text-nect-coral" fill="currentColor" strokeWidth={0} />
                        {evento.avaliacaoMedia.toLocaleString('pt-BR')} ({evento.totalAvaliacoes})
                      </span>
                    )}
                  </p>
                </div>

                <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-nect-gray transition-colors duration-200 group-hover:text-nect-lilac">
                  <span className="hidden sm:inline">Gerenciar</span>
                  <ChevronRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-nect-gray">
            <p className="font-heading text-lg font-extrabold text-nect-white">Ainda não criou nenhum evento</p>
            <p className="mt-1 text-sm">Crie o seu primeiro evento para começar a gerenciar na plataforma.</p>
            <Link
              href={routes.eventos.criar}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
            >
              <Plus className="size-4" />
              Criar meu primeiro evento
            </Link>
          </div>
        )}
      </section>

    </div>
  )
}