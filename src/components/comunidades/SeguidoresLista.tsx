'use client'

import { useCallback, useEffect, useState } from 'react'
import { UsersRound } from 'lucide-react'
import { listCommunityFollowers, type CommunityOrganizer } from '@/api/communities'
import { useToast } from '@/components/ui/ToastProvider'
import { iniciais } from '@/lib/formatters'

const PAGE_SIZE = 30

/**
 * Seguidores da comunidade (GET /communities/:id/followers). A tela que usa já
 * garante que quem está vendo é o dono, o único com acesso à rota.
 */
export function SeguidoresLista({ comunidadeId }: { comunidadeId: string }) {
  const { addToast } = useToast()

  const [seguidores, setSeguidores] = useState<CommunityOrganizer[]>([])
  const [pagina, setPagina] = useState({ atual: 0, total: 0, registros: 0 })
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [carregandoMais, setCarregandoMais] = useState(false)

  const buscar = useCallback(
    async (page: number) => {
      const { data } = await listCommunityFollowers(comunidadeId, { page, pageSize: PAGE_SIZE })
      setSeguidores((atuais) => (page === 1 ? data.data : [...atuais, ...data.data]))
      setPagina({ atual: data.page, total: data.totalPages, registros: data.total })
    },
    [comunidadeId],
  )

  useEffect(() => {
    let active = true
    buscar(1)
      .then(() => active && setStatus('ready'))
      .catch(() => active && setStatus('error'))
    return () => {
      active = false
    }
  }, [buscar])

  async function carregarMais() {
    if (carregandoMais) return
    setCarregandoMais(true)
    try {
      await buscar(pagina.atual + 1)
    } catch {
      addToast({ type: 'error', title: 'Erro ao carregar seguidores', description: 'Tente novamente.' })
    } finally {
      setCarregandoMais(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="grid animate-pulse gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-[68px] rounded-2xl border border-nect-border bg-nect-card/70" />
        ))}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-12 text-center text-sm text-nect-gray">
        Não foi possível carregar os seguidores. Tente novamente em instantes.
      </div>
    )
  }

  if (seguidores.length === 0) {
    return (
      <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-16 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-nect-border bg-nect-bg text-nect-violet">
          <UsersRound className="size-5" />
        </span>
        <p className="mt-4 font-heading text-lg font-extrabold text-nect-white">Nenhum seguidor ainda</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-nect-gray">
          Compartilhe a página pública da comunidade: quem seguir aparece aqui.
        </p>
      </div>
    )
  }

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {seguidores.map((pessoa) => (
          <li
            key={pessoa.id}
            className="flex min-w-0 items-center gap-3 rounded-2xl border border-nect-border bg-nect-card/70 p-3.5"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-nect-violet/15 font-heading text-xs font-bold text-nect-lilac">
              {iniciais(pessoa.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-nect-white">{pessoa.name}</p>
              <p className="truncate text-xs text-nect-gray">{pessoa.email}</p>
            </div>
          </li>
        ))}
      </ul>

      {pagina.atual < pagina.total && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={carregarMais}
            disabled={carregandoMais}
            className="cursor-pointer rounded-full border border-nect-violet px-6 py-2.5 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {carregandoMais ? 'Carregando...' : `Carregar mais (${pagina.registros - seguidores.length})`}
          </button>
        </div>
      )}
    </>
  )
}
