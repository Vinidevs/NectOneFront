'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Shapes } from 'lucide-react'
import { Destaque, PageHeader } from '@/components/ui/PageHeader'
import { listMyCommunities, type CommunityData } from '@/api/communities'
import { OrganizerRoute } from '@/components/auth/OrganizerRoute'
import CommunityCard, { CommunityCardSkeleton } from '@/components/comunidades/CommunityCard'
import { useToast } from '@/components/ui/ToastProvider'
import { routes } from '@/lib/routes'

export default function MinhasComunidadesPage() {
  return (
    <OrganizerRoute>
      <MinhasComunidades />
    </OrganizerRoute>
  )
}

function MinhasComunidades() {
  const { addToast } = useToast()
  const [comunidades, setComunidades] = useState<CommunityData[] | null>(null)

  useEffect(() => {
    let active = true
    listMyCommunities({ page: 1, pageSize: 100 })
      .then(({ data }) => active && setComunidades(data.data))
      .catch(() => {
        if (!active) return
        // 401 é tratado pelo interceptor + AuthContext; aqui cai rede/500.
        setComunidades([])
        addToast({
          type: 'error',
          title: 'Erro ao carregar comunidades',
          description: 'Não foi possível buscar as suas comunidades. Tente novamente.',
        })
      })
    return () => {
      active = false
    }
  }, [addToast])

  const total = comunidades?.length ?? 0
  const seguidores = comunidades?.reduce((soma, c) => soma + c.seguidores, 0) ?? 0

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:pt-14">
      <PageHeader
        eyebrow={{ icone: Shapes, texto: 'Organizador' }}
        titulo={
          <>
            Minhas <Destaque>comunidades</Destaque>
          </>
        }
        descricao={
          comunidades && total > 0
            ? `${total} comunidade${total !== 1 ? 's' : ''} · ${seguidores} seguidor${seguidores !== 1 ? 'es' : ''} no total`
            : 'Crie e gerencie as comunidades que agrupam os seus eventos.'
        }
        acoes={
          <Link
            href={routes.comunidades.criar}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0"
          >
            <Plus className="size-4" />
            Nova comunidade
          </Link>
        }
      />

      <section className="mt-10">
        {comunidades === null ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <CommunityCardSkeleton key={i} />
            ))}
          </div>
        ) : total > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {comunidades.map((comunidade) => (
              <CommunityCard
                key={comunidade.id}
                community={comunidade}
                href={routes.gestaoComunidade(comunidade.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-nect-border px-6 py-20 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-nect-border bg-nect-card text-nect-violet">
              <Shapes className="size-6" strokeWidth={1.8} />
            </span>
            <p className="mt-4 font-heading text-lg font-extrabold text-nect-white">Você ainda não criou comunidades</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-nect-gray">
              Uma comunidade agrupa os seus eventos e deixa as pessoas acompanharem tudo o que você organiza.
            </p>
            <Link
              href={routes.comunidades.criar}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
            >
              <Plus className="size-4" />
              Criar minha primeira comunidade
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}
