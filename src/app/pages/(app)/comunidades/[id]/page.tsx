'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { ArrowLeft, Users } from 'lucide-react'
import { getCommunityById, type CommunityDetailData } from '@/api/communities'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import EventCard from '@/components/ui/EventCard'
import { capaBackground } from '@/lib/capa'
import { routes } from '@/lib/routes'

type RequestState = 'loading' | 'success' | 'not-found' | 'error'

function DetalheSkeleton() {
  return (
    <div className="mx-auto max-w-4xl animate-pulse px-5 pb-16 pt-10 md:pt-14">
      <div className="h-56 w-full rounded-2xl bg-white/5 md:h-72" />
      <div className="mt-6 h-9 w-1/2 rounded bg-white/5" />
      <div className="mt-4 h-4 w-1/3 rounded bg-white/5" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-64 rounded-2xl bg-white/5" />
        ))}
      </div>
    </div>
  )
}

export default function ComunidadeDetalhePage() {
  const params = useParams<{ id: string }>()

  const [community, setCommunity] = useState<CommunityDetailData | null>(null)
  const [status, setStatus] = useState<RequestState>('loading')

  useEffect(() => {
    let active = true

    async function loadCommunity() {
      setStatus('loading')

      try {
        const { data } = await getCommunityById(params.id)
        if (active) {
          setCommunity(data)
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

    loadCommunity()

    return () => {
      active = false
    }
  }, [params.id])

  if (status === 'loading') {
    return <DetalheSkeleton />
  }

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

  if (status === 'error' || !community) {
    return (
      <EventStateMessage
        title="Não foi possível carregar a comunidade"
        description="Tente novamente em instantes."
      />
    )
  }

  const { proximosEventos } = community

  return (
    <div className="mx-auto max-w-4xl px-5 pb-16 pt-10 md:pt-14">
      <Link
        href={routes.comunidades.lista}
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors duration-200 hover:text-nect-white"
      >
        <ArrowLeft className="size-4" />
        Voltar para comunidades
      </Link>

      <article className="mt-5 overflow-hidden rounded-2xl border border-nect-border bg-nect-card shadow-[0_18px_40px_-28px_rgba(0,0,0,1)]">
        <div
          className="h-56 w-full bg-cover bg-center md:h-72"
          style={{
            backgroundImage: capaBackground(community.imagemCapa),
          }}
        />

        <div className="flex flex-col gap-6 p-5 md:p-8">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-nect-violet/20 bg-nect-violet/10 px-3 py-1 text-xs font-medium text-nect-lilac">
                <Users className="size-3.5" />
                Comunidade
              </span>
            </div>

            <h1 className="font-heading text-3xl font-extrabold leading-tight text-nect-white md:text-4xl">
              {community.nome}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-nect-white">
            <div className="flex items-center gap-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-gradient font-heading text-[10px] font-bold text-nect-white">
                {community.organizador.name
                  .split(' ')
                  .slice(0, 2)
                  .map((parte) => parte[0])
                  .join('')
                  .toUpperCase()}
              </span>
              <span>
                Organizado por <strong className="text-nect-white">{community.organizador.name}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="size-4 text-nect-violet" />
              <span>
                <strong className="text-nect-white">{community.seguidores}</strong>{' '}
                {community.seguidores === 1 ? 'seguidor' : 'seguidores'}
              </span>
            </div>
          </div>

          <div>
            <h2 className="font-heading text-sm font-extrabold uppercase tracking-wide text-nect-gray">
              Sobre a comunidade
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-nect-white/90">
              {community.descricao}
            </p>
          </div>
        </div>
      </article>

      <section className="mt-12">
        <h2 className="mb-5 font-heading text-xl font-extrabold text-nect-white">
          Próximos eventos
        </h2>

        {proximosEventos.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {proximosEventos.map((evento, index) => (
              <div
                key={evento.id}
                className="motion-safe:fill-mode-both motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-500"
                style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
              >
                <EventCard evento={evento} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-16 text-center">
            <p className="font-heading text-lg font-extrabold text-nect-white">
              Nenhum evento futuro
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-nect-gray">
              Esta comunidade ainda não tem eventos agendados. Volte em breve para conferir as novidades.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}