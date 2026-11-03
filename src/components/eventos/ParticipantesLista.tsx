'use client'

import { useCallback, useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { listParticipants, type Participant } from '@/api/registrations'
import { useToast } from '@/components/ui/ToastProvider'

const PAGE_SIZE = 50

const dataInscricao = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

function SkeletonLista() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex gap-6 border-b border-nect-border px-6 py-4 last:border-b-0">
          <div className="h-4 w-1/4 rounded bg-white/5" />
          <div className="h-4 w-1/3 rounded bg-white/5" />
          <div className="h-4 w-1/6 rounded bg-white/5" />
        </div>
      ))}
    </div>
  )
}

/**
 * Inscritos confirmados de um evento (GET /events/:id/participants). A tela
 * que usa já garante que quem está vendo é o organizador dono.
 */
export function ParticipantesLista({ eventoId }: { eventoId: string }) {
  const { addToast } = useToast()

  const [participantes, setParticipantes] = useState<Participant[]>([])
  const [pagina, setPagina] = useState({ atual: 0, total: 0 })
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [carregandoMais, setCarregandoMais] = useState(false)

  const buscar = useCallback(
    async (page: number) => {
      const { data } = await listParticipants(eventoId, { page, pageSize: PAGE_SIZE })
      setParticipantes((atuais) => (page === 1 ? data.data : [...atuais, ...data.data]))
      setPagina({ atual: data.page, total: data.totalPages })
    },
    [eventoId],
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
      addToast({
        type: 'error',
        title: 'Erro ao carregar participantes',
        description: 'Não foi possível buscar a próxima página. Tente novamente.',
      })
    } finally {
      setCarregandoMais(false)
    }
  }

  if (status === 'loading') return <SkeletonLista />

  if (status === 'error') {
    return (
      <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-12 text-center text-sm text-nect-gray">
        Não foi possível carregar os participantes. Tente novamente em instantes.
      </div>
    )
  }

  if (participantes.length === 0) {
    return (
      <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-16 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-nect-border bg-nect-bg text-nect-violet">
          <Users className="size-5" />
        </span>
        <p className="mt-4 font-heading text-lg font-extrabold text-nect-white">Nenhum inscrito até o momento</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-nect-gray">
          Assim que alguém se inscrever no evento, a pessoa aparece nesta lista.
        </p>
      </div>
    )
  }

  return (
    <>
      {/* Mobile: lista empilhada, para nome e e-mail não ficarem cortados numa tabela que rola de lado. */}
      <ul className="divide-y divide-nect-border overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70 md:hidden">
        {participantes.map((p) => (
          <li key={p.id} className="px-5 py-4">
            <p className="font-semibold text-nect-white">{p.usuario.name}</p>
            <p className="mt-0.5 break-all text-sm text-nect-gray">{p.usuario.email}</p>
            <p className="mt-1.5 text-xs text-nect-gray">Inscrito em {dataInscricao.format(new Date(p.createdAt))}</p>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70 md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-nect-border bg-nect-bg/60 text-xs uppercase tracking-wide text-nect-gray">
            <tr>
              <th className="px-6 py-3.5 font-semibold">Participante</th>
              <th className="px-6 py-3.5 font-semibold">E-mail</th>
              <th className="px-6 py-3.5 text-right font-semibold">Inscrito em</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-nect-border">
            {participantes.map((p) => (
              <tr key={p.id} className="transition-colors duration-150 hover:bg-white/[0.03]">
                <td className="px-6 py-4 font-semibold text-nect-white">{p.usuario.name}</td>
                <td className="break-all px-6 py-4 text-nect-gray">{p.usuario.email}</td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-nect-gray">
                  {dataInscricao.format(new Date(p.createdAt))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagina.atual < pagina.total && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={carregarMais}
            disabled={carregandoMais}
            className="cursor-pointer rounded-full border border-nect-violet px-6 py-2.5 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {carregandoMais ? 'Carregando...' : 'Carregar mais'}
          </button>
        </div>
      )}
    </>
  )
}
