'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Users } from 'lucide-react'
import CommunityCard from '@/components/comunidades/CommunityCard'
import { listCommunities, type CommunityData } from '@/api/communities'
import { useToast } from '@/components/ui/ToastProvider'

const PAGE_SIZE = 9

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-nect-border bg-nect-card">
      <div className="h-40 bg-white/5" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-3/4 rounded bg-white/5" />
        <div className="h-3 w-1/2 rounded bg-white/5" />
        <div className="h-3 w-1/3 rounded bg-white/5" />
      </div>
    </div>
  )
}

export default function CommunityListingPage() {
  const { addToast } = useToast()

  const [busca, setBusca] = useState('')
  const [buscaDebounced, setBuscaDebounced] = useState('')

  const [comunidades, setComunidades] = useState<CommunityData[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [carregando, setCarregando] = useState(true)
  const [carregandoMais, setCarregandoMais] = useState(false)

  // Debounce da busca textual
  useEffect(() => {
    const timer = setTimeout(() => setBuscaDebounced(busca), 400)
    return () => clearTimeout(timer)
  }, [busca])

  const buscarComunidades = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) setCarregandoMais(true)
      else setCarregando(true)

      try {
        const { data } = await listCommunities({
          page: targetPage,
          pageSize: PAGE_SIZE,
          search: buscaDebounced || undefined,
        })

        setComunidades((prev) => (append ? [...prev, ...data.data] : data.data))
        setPage(data.page)
        setTotalPages(data.totalPages)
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
    [buscaDebounced, addToast]
  )

  // Refaz a busca do zero quando a busca debounced muda
  useEffect(() => {
    buscarComunidades(1, false)
  }, [buscarComunidades])

  const carregarMais = () => {
    if (carregandoMais || page >= totalPages) return
    buscarComunidades(page + 1, true)
  }

  const limparBusca = () => setBusca('')

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:pt-14">
      {/* Hero Section + Busca */}
      <section>
        <h1 className="font-heading text-3xl font-extrabold leading-tight md:text-5xl">
          Descubra <span className="text-nect-violet">comunidades</span>.
        </h1>
        <p className="mt-3 max-w-lg text-nect-gray">
          Encontre grupos, coletivos e organizações que compartilham os seus interesses.
        </p>

        <div className="mt-7 rounded-[20px] border border-nect-border bg-nect-card/70 p-3 shadow-[0_20px_60px_-30px_rgba(0,0,0,.9)] md:p-4">
          <div className="flex flex-1 items-center gap-2 rounded-2xl border border-nect-border bg-nect-bg px-4 py-3 transition focus-within:border-nect-violet">
            <Search className="size-[18px] text-nect-gray" strokeWidth={2} />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar comunidades por nome..."
              className="w-full bg-transparent text-sm text-nect-white outline-none placeholder:text-nect-gray"
            />
          </div>
        </div>
      </section>

      {/* Listagem de Resultados */}
      <section className="mt-10">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-heading text-xl font-extrabold">Comunidades em destaque</h2>
          {!carregando && (
            <span className="text-sm text-nect-gray">
              {comunidades.length} comunidade{comunidades.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {carregando ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : comunidades.length > 0 ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {comunidades.map((comunidade, index) => (
                <div
                  key={comunidade.id}
                  className="motion-safe:fill-mode-both motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-500"
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <CommunityCard community={comunidade} />
                </div>
              ))}
            </div>

            {page < totalPages && (
              <div className="mt-8 flex justify-center">
                <button
                  onClick={carregarMais}
                  disabled={carregandoMais}
                  className="cursor-pointer rounded-full border border-nect-border px-6 py-2.5 text-sm font-semibold text-nect-white transition-colors duration-200 hover:border-nect-violet disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {carregandoMais ? 'Carregando...' : 'Carregar mais comunidades'}
                </button>
              </div>
            )}
          </>
        ) : (
          /* Estado Vazio (Empty State) */
          <div className="py-20 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-nect-border text-nect-gray">
              <Users className="size-[22px]" strokeWidth={1.8} />
            </div>
            <p className="mt-4 font-heading text-lg font-extrabold">Nenhuma comunidade encontrada</p>
            <p className="mt-1 text-sm text-nect-gray">
              {buscaDebounced ? 'Tente buscar por outro nome.' : 'Ainda não há comunidades cadastradas.'}
            </p>
            {buscaDebounced && (
              <button
                onClick={limparBusca}
                className="mt-5 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
              >
                Limpar busca
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  )
}