'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, CalendarDays, CalendarPlus, Settings2, UsersRound } from 'lucide-react'
import { getCommunityById, type CommunityDetailData } from '@/api/communities'
import { useAuth } from '@/contexts/AuthContext'
import { CommunityFollowButton } from '@/components/comunidades/CommunityFollowButton'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import EventCard from '@/components/ui/EventCard'
import { capaBackground } from '@/lib/capa'
import { iniciais, plural } from '@/lib/formatters'
import { lerErroDaApi } from '@/lib/apiError'
import { routes } from '@/lib/routes'

type RequestState = 'loading' | 'success' | 'not-found' | 'error'

const desde = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })

function DetalheSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse px-5 pb-16 pt-8 md:pt-14">
      <div className="h-4 w-40 rounded bg-white/5" />
      <div className="mt-5 aspect-[3/1] w-full rounded-3xl bg-white/5" />
      <div className="-mt-10 ml-4 size-20 rounded-3xl border-4 border-nect-bg bg-white/10 md:ml-8" />
      <div className="mt-5 h-9 w-1/2 rounded bg-white/5" />
      <div className="mt-3 h-4 w-1/3 rounded bg-white/5" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-72 rounded-2xl bg-white/5" />
        ))}
      </div>
    </div>
  )
}

export default function ComunidadeDetalhePage() {
  const params = useParams<{ id: string }>()
  const { user, status: authStatus } = useAuth()

  const [comunidade, setComunidade] = useState<CommunityDetailData | null>(null)
  const [status, setStatus] = useState<RequestState>('loading')

  // isFollowing depende de quem está vendo: espera a sessão resolver e busca de
  // novo se a conta mudar.
  const viewerId = authStatus === 'loading' ? undefined : (user?.id ?? null)

  useEffect(() => {
    if (viewerId === undefined) return
    let active = true

    getCommunityById(params.id)
      .then(({ data }) => {
        if (!active) return
        setComunidade(data)
        setStatus('success')
      })
      .catch((error) => {
        if (!active) return
        setStatus(lerErroDaApi(error).status === 404 ? 'not-found' : 'error')
      })

    return () => {
      active = false
    }
  }, [params.id, viewerId])

  if (status === 'loading') return <DetalheSkeleton />

  if (status === 'not-found') {
    return (
      <EventStateMessage
        title="Comunidade não encontrada"
        description="A comunidade que você está procurando não existe ou foi removida."
      >
        <Link
          href={routes.comunidades.lista}
          className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
        >
          Ver todas as comunidades
        </Link>
      </EventStateMessage>
    )
  }

  if (status === 'error' || !comunidade) {
    return (
      <EventStateMessage title="Não foi possível carregar a comunidade" description="Tente novamente em instantes." />
    )
  }

  const ehDono = user?.id === comunidade.organizadorId

  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-8 md:pt-14">
      <Link
        href={routes.comunidades.lista}
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors duration-200 hover:text-nect-white"
      >
        <ArrowLeft className="size-4" />
        Comunidades
      </Link>

      <header className="mt-5">
        <div
          className="relative aspect-[3/1] overflow-hidden rounded-3xl border border-nect-border bg-cover bg-center"
          style={{ backgroundImage: capaBackground(comunidade.imagem) }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-nect-bg/80 via-transparent to-transparent" />
        </div>

        <div className="relative px-4 md:px-8">
          <span className="-mt-10 grid size-20 place-items-center rounded-3xl border-4 border-nect-bg bg-brand-gradient font-heading text-2xl font-bold text-nect-white shadow-xl md:-mt-12 md:size-24 md:text-3xl">
            {iniciais(comunidade.nome)}
          </span>

          <div className="mt-4 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <h1 className="break-words font-heading text-3xl font-extrabold leading-tight text-nect-white md:text-4xl">
                {comunidade.nome}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-nect-gray">
                <span className="inline-flex items-center gap-1.5">
                  <UsersRound className="size-4 text-nect-violet" />
                  <strong className="font-semibold text-nect-white">
                    {plural(comunidade.seguidores, 'seguidor', 'seguidores')}
                  </strong>
                </span>
                <span>Desde {desde.format(new Date(comunidade.createdAt))}</span>
              </p>
            </div>

            <div className="shrink-0">
              {ehDono ? (
                <Link
                  href={routes.gestaoComunidade(comunidade.id)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-nect-border bg-white/5 px-5 py-2.5 text-sm font-semibold text-nect-white transition-colors duration-200 hover:bg-white/10 md:w-auto"
                >
                  <Settings2 className="size-4" />
                  Gerenciar comunidade
                </Link>
              ) : (
                <CommunityFollowButton
                  className="w-full md:w-auto"
                  communityId={comunidade.id}
                  communityName={comunidade.nome}
                  organizadorId={comunidade.organizadorId}
                  isFollowing={comunidade.isFollowing}
                  onChange={(isFollowing, delta) =>
                    setComunidade((atual) =>
                      atual ? { ...atual, isFollowing, seguidores: Math.max(atual.seguidores + delta, 0) } : atual,
                    )
                  }
                />
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-nect-border bg-nect-card/70 p-5 md:p-6 lg:col-span-2">
          <h2 className="font-heading text-sm font-extrabold uppercase tracking-wide text-nect-gray">Sobre</h2>
          <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-nect-white/90">
            {comunidade.descricao}
          </p>
        </section>

        <aside className="h-fit rounded-2xl border border-nect-border bg-nect-card/70 p-5 md:p-6">
          <h2 className="font-heading text-sm font-extrabold uppercase tracking-wide text-nect-gray">Organização</h2>
          <div className="mt-4 flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-gradient font-heading text-xs font-bold text-nect-white">
              {iniciais(comunidade.organizador.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-nect-white">{comunidade.organizador.name}</p>
              <p className="text-xs text-nect-gray">Organizador{ehDono ? ' (você)' : ''}</p>
            </div>
          </div>
        </aside>
      </div>

      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between gap-3">
          <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold text-nect-white">
            <CalendarDays className="size-5 text-nect-violet" />
            Próximos eventos
          </h2>
          {ehDono && (
            <Link
              href={routes.eventos.criarNaComunidade(comunidade.id)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-sm font-semibold text-nect-lilac underline decoration-nect-lilac/40 underline-offset-4 transition-colors duration-200 hover:decoration-nect-lilac"
            >
              <CalendarPlus className="size-4" />
              Novo evento
            </Link>
          )}
        </div>

        {comunidade.eventos.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {comunidade.eventos.map((evento, index) => (
              <div
                key={evento.id}
                className="h-full motion-safe:fill-mode-both motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-500"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <EventCard evento={evento} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-nect-border px-6 py-14 text-center">
            <p className="font-heading text-lg font-extrabold text-nect-white">Nenhum evento agendado</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-nect-gray">
              {ehDono
                ? 'Crie um evento vinculado a esta comunidade para ele aparecer aqui.'
                : 'Siga a comunidade e volte em breve para conferir as novidades.'}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
