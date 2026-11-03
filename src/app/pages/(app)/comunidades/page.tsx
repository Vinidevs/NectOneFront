'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Compass, Heart, Plus, Search, UsersRound, X } from 'lucide-react'
import CommunityCard, { CommunityCardSkeleton } from '@/components/comunidades/CommunityCard'
import {
  listCommunities,
  listFollowingCommunities,
  type CommunityData,
} from '@/api/communities'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/ToastProvider'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 9

type Aba = 'explorar' | 'seguindo'

export default function ComunidadesPage() {
  return (
    // useSearchParams (aba na URL) precisa de um Suspense acima dele.
    <Suspense fallback={<GradeSkeleton />}>
      <Comunidades />
    </Suspense>
  )
}

function GradeSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <CommunityCardSkeleton key={i} />
      ))}
    </div>
  )
}

function Comunidades() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, isOrganizer } = useAuth()
  const { addToast } = useToast()

  // "Seguindo" só existe para quem está logado.
  const aba: Aba = isAuthenticated && searchParams.get('aba') === 'seguindo' ? 'seguindo' : 'explorar'

  const [busca, setBusca] = useState('')
  const [buscaDebounced, setBuscaDebounced] = useState('')
  const [comunidades, setComunidades] = useState<CommunityData[]>([])
  const [pagina, setPagina] = useState({ atual: 1, total: 1, registros: 0 })
  const [carregando, setCarregando] = useState(true)
  const [carregandoMais, setCarregandoMais] = useState(false)

  // Debounce da busca para não disparar uma requisição por tecla.
  useEffect(() => {
    const timer = setTimeout(() => setBuscaDebounced(busca.trim()), 400)
    return () => clearTimeout(timer)
  }, [busca])

  const buscar = useCallback(
    async (page: number, append: boolean) => {
      if (append) setCarregandoMais(true)
      else setCarregando(true)

      try {
        const { data } =
          aba === 'seguindo'
            ? await listFollowingCommunities({ page, pageSize: PAGE_SIZE })
            : await listCommunities({ page, pageSize: PAGE_SIZE, search: buscaDebounced || undefined })

        setComunidades((atuais) => (append ? [...atuais, ...data.data] : data.data))
        setPagina({ atual: data.page, total: data.totalPages, registros: data.total })
      } catch {
        addToast({
          type: 'error',
          title: 'Erro ao carregar comunidades',
          description: 'Não foi possível buscar as comunidades. Tente novamente.',
        })
      } finally {
        setCarregando(false)
        setCarregandoMais(false)
      }
    },
    [aba, buscaDebounced, addToast],
  )

  useEffect(() => {
    buscar(1, false)
  }, [buscar])

  // A rota de "seguindo" não tem busca no back; filtra o que já veio.
  const visiveis =
    aba === 'seguindo' && buscaDebounced
      ? comunidades.filter((c) => c.nome.toLowerCase().includes(buscaDebounced.toLowerCase()))
      : comunidades

  function trocarAba(proxima: Aba) {
    router.replace(proxima === 'seguindo' ? routes.comunidades.seguindo : routes.comunidades.lista, {
      scroll: false,
    })
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:pt-14">
      <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-nect-violet/25 bg-nect-violet/10 px-3 py-1 text-xs font-semibold text-nect-lilac">
            <UsersRound className="size-3.5" />
            Comunidades
          </span>
          <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight md:text-5xl">
            Encontre a sua <span className="text-brand-gradient">turma</span>.
          </h1>
          <p className="mt-3 max-w-lg text-sm text-nect-gray md:text-base">
            Grupos, coletivos e organizações que fazem eventos sobre o que você curte. Siga para não perder nenhum.
          </p>
        </div>

        {isOrganizer && (
          <Link
            href={routes.comunidades.criar}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0"
          >
            <Plus className="size-4" />
            Criar comunidade
          </Link>
        )}
      </section>

      <div className="mt-8 flex flex-col gap-3 rounded-[20px] border border-nect-border bg-nect-card/70 p-3 shadow-[0_20px_60px_-30px_rgba(0,0,0,.9)] backdrop-blur sm:flex-row sm:items-center">
        <label className="flex flex-1 items-center gap-2 rounded-2xl border border-nect-border bg-nect-bg px-4 py-3 transition focus-within:border-nect-violet">
          <Search className="size-[18px] shrink-0 text-nect-gray" />
          <span className="sr-only">Buscar comunidades</span>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={aba === 'seguindo' ? 'Filtrar comunidades que você segue' : 'Buscar comunidades por nome'}
            className="w-full min-w-0 bg-transparent text-sm text-nect-white outline-none placeholder:text-nect-gray [&::-webkit-search-cancel-button]:hidden"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-nect-gray transition-colors hover:bg-white/5 hover:text-nect-white"
            >
              <X className="size-3.5" />
            </button>
          )}
        </label>

        {isAuthenticated && (
          <div role="tablist" aria-label="Filtrar comunidades" className="flex shrink-0 rounded-full border border-nect-border bg-nect-bg p-0.5">
            {(
              [
                { valor: 'explorar', rotulo: 'Explorar', icone: Compass },
                { valor: 'seguindo', rotulo: 'Seguindo', icone: Heart },
              ] as const
            ).map(({ valor, rotulo, icone: Icone }) => (
              <button
                key={valor}
                type="button"
                role="tab"
                aria-selected={aba === valor}
                onClick={() => trocarAba(valor)}
                className={cn(
                  'flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:flex-none',
                  aba === valor ? 'bg-nect-violet text-nect-white shadow-md shadow-nect-violet/30' : 'text-nect-gray hover:text-nect-white',
                )}
              >
                <Icone className="size-3.5" />
                {rotulo}
              </button>
            ))}
          </div>
        )}
      </div>

      <section className="mt-10">
        <div className="mb-5 flex items-baseline justify-between gap-3">
          <h2 className="font-heading text-xl font-extrabold">
            {aba === 'seguindo' ? 'Comunidades que você segue' : buscaDebounced ? 'Resultados da busca' : 'Todas as comunidades'}
          </h2>
          {!carregando && (
            <span className="shrink-0 text-sm text-nect-gray">
              {aba === 'seguindo' && buscaDebounced ? visiveis.length : pagina.registros} no total
            </span>
          )}
        </div>

        {carregando ? (
          <GradeSkeleton />
        ) : visiveis.length > 0 ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visiveis.map((comunidade, index) => (
                <div
                  key={comunidade.id}
                  className="h-full motion-safe:fill-mode-both motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-500"
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <CommunityCard community={comunidade} href={routes.comunidades.detalhe(comunidade.id)} />
                </div>
              ))}
            </div>

            {pagina.atual < pagina.total && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => buscar(pagina.atual + 1, true)}
                  disabled={carregandoMais}
                  className="cursor-pointer rounded-full border border-nect-border px-6 py-2.5 text-sm font-semibold text-nect-white transition-colors duration-200 hover:border-nect-violet disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {carregandoMais ? 'Carregando...' : 'Carregar mais comunidades'}
                </button>
              </div>
            )}
          </>
        ) : (
          <EstadoVazio
            aba={aba}
            buscando={!!buscaDebounced}
            onLimpar={() => setBusca('')}
            onExplorar={() => trocarAba('explorar')}
          />
        )}
      </section>
    </div>
  )
}

function EstadoVazio({
  aba,
  buscando,
  onLimpar,
  onExplorar,
}: {
  aba: Aba
  buscando: boolean
  onLimpar: () => void
  onExplorar: () => void
}) {
  const botao =
    'mt-5 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white'

  return (
    <div className="rounded-2xl border border-dashed border-nect-border px-6 py-20 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-nect-border bg-nect-card text-nect-violet">
        <UsersRound className="size-6" strokeWidth={1.8} />
      </span>
      <p className="mt-4 font-heading text-lg font-extrabold">
        {buscando
          ? 'Nenhuma comunidade com esse nome'
          : aba === 'seguindo'
            ? 'Você ainda não segue nenhuma comunidade'
            : 'Ainda não há comunidades por aqui'}
      </p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-nect-gray">
        {buscando
          ? 'Confira a grafia ou tente outro termo.'
          : aba === 'seguindo'
            ? 'Explore as comunidades e siga as que combinam com você.'
            : 'Assim que um organizador criar a primeira, ela aparece aqui.'}
      </p>
      {buscando ? (
        <button type="button" onClick={onLimpar} className={botao}>
          Limpar busca
        </button>
      ) : (
        aba === 'seguindo' && (
          <button type="button" onClick={onExplorar} className={botao}>
            Explorar comunidades
          </button>
        )
      )}
    </div>
  )
}
