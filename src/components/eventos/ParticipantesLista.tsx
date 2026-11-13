'use client'

import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, Download, Loader2, Search, Undo2, UserCheck, Users } from 'lucide-react'
import { checkin, listParticipants, undoCheckin, type Participant } from '@/api/registrations'
import { useToast } from '@/components/ui/ToastProvider'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 50

const dataInscricao = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const horaCheckin = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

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

/** Campo de CSV com aspas quando precisa (vírgula, aspas, quebra de linha). */
function celulaCsv(valor: string) {
  return /[",;\n]/.test(valor) ? `"${valor.replace(/"/g, '""')}"` : valor
}

/**
 * Inscritos confirmados de um evento (GET /events/:id/participants), com busca,
 * presença (check-in manual) e exportação. A tela que usa já garante que quem
 * está vendo é o organizador dono.
 */
export function ParticipantesLista({ eventoId, eventoTitulo }: { eventoId: string; eventoTitulo?: string }) {
  const { addToast } = useToast()

  const [participantes, setParticipantes] = useState<Participant[]>([])
  const [pagina, setPagina] = useState({ atual: 0, total: 0, registros: 0 })
  const [resumo, setResumo] = useState({ confirmados: 0, checkins: 0 })
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [carregandoMais, setCarregandoMais] = useState(false)
  const [busca, setBusca] = useState('')
  const [buscaAplicada, setBuscaAplicada] = useState('')
  const [alterando, setAlterando] = useState<string | null>(null)
  const [exportando, setExportando] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setBuscaAplicada(busca.trim()), 350)
    return () => clearTimeout(timer)
  }, [busca])

  const buscar = useCallback(
    async (page: number) => {
      const { data } = await listParticipants(eventoId, { page, pageSize: PAGE_SIZE, busca: buscaAplicada || undefined })
      setParticipantes((atuais) => (page === 1 ? data.data : [...atuais, ...data.data]))
      setPagina({ atual: data.page, total: data.totalPages, registros: data.total })
      setResumo(data.resumo)
    },
    [eventoId, buscaAplicada],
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

  async function alternarPresenca(p: Participant) {
    setAlterando(p.id)
    try {
      const { data } = p.checkinEm ? await undoCheckin(eventoId, p.id) : await checkin(eventoId, { inscricaoId: p.id })
      setParticipantes((atuais) => atuais.map((item) => (item.id === p.id ? { ...item, checkinEm: data.checkinEm } : item)))
      setResumo((atual) => ({ ...atual, checkins: atual.checkins + (data.checkinEm ? 1 : -1) }))
    } catch {
      addToast({ type: 'error', title: 'Não foi possível atualizar a presença', description: 'Tente novamente em instantes.' })
    } finally {
      setAlterando(null)
    }
  }

  /** Baixa todos os inscritos (todas as páginas, sem o filtro da busca) em CSV. */
  async function exportarCsv() {
    setExportando(true)
    try {
      const todos: Participant[] = []
      for (let page = 1; ; page++) {
        const { data } = await listParticipants(eventoId, { page, pageSize: 100 })
        todos.push(...data.data)
        if (page >= data.totalPages) break
      }

      const linhas = [
        ['Nome', 'E-mail', 'Inscrito em', 'Check-in'],
        ...todos.map((p) => [
          p.usuario.name,
          p.usuario.email,
          dataInscricao.format(new Date(p.createdAt)),
          p.checkinEm ? dataInscricao.format(new Date(p.checkinEm)) : '',
        ]),
      ]
      // BOM + ponto e vírgula: o Excel em português abre com acentos e colunas certas.
      const csv = '﻿' + linhas.map((linha) => linha.map(celulaCsv).join(';')).join('\r\n')
      const href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
      const a = document.createElement('a')
      a.href = href
      a.download = `participantes-${(eventoTitulo ?? 'evento').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.csv`
      a.click()
      URL.revokeObjectURL(href)
    } catch {
      addToast({ type: 'error', title: 'Não foi possível exportar', description: 'Tente novamente em instantes.' })
    } finally {
      setExportando(false)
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

  if (resumo.confirmados === 0) {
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

  // Função de render (não componente): definida aqui dentro, um componente remontaria a cada render.
  function botaoPresenca(p: Participant, compacto = false) {
    const carregando = alterando === p.id
    return (
      <button
        type="button"
        onClick={() => alternarPresenca(p)}
        disabled={carregando}
        title={p.checkinEm ? 'Desfazer check-in' : 'Marcar presença'}
        className={cn(
          'group inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-200 disabled:cursor-wait disabled:opacity-60',
          p.checkinEm
            ? 'bg-nect-violet/15 text-nect-lilac hover:bg-nect-coral/10 hover:text-nect-coral'
            : 'border border-nect-border text-nect-gray hover:border-nect-violet hover:text-nect-white',
        )}
      >
        {carregando ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : p.checkinEm ? (
          <>
            <CheckCircle2 className="size-3.5 group-hover:hidden" />
            <Undo2 className="hidden size-3.5 group-hover:block" />
          </>
        ) : (
          <UserCheck className="size-3.5" />
        )}
        {p.checkinEm ? `Presente ${horaCheckin.format(new Date(p.checkinEm))}` : compacto ? 'Presença' : 'Marcar presença'}
      </button>
    )
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-nect-gray">
          <strong className="text-nect-white">{resumo.confirmados}</strong> {resumo.confirmados === 1 ? 'inscrito' : 'inscritos'} ·{' '}
          <strong className="text-nect-white">{resumo.checkins}</strong> {resumo.checkins === 1 ? 'presente' : 'presentes'}
        </p>
        <div className="flex gap-2">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-nect-border bg-nect-bg px-4 py-2 transition focus-within:border-nect-violet sm:w-64 sm:flex-none">
            <Search className="size-4 shrink-0 text-nect-gray" />
            <span className="sr-only">Buscar participante</span>
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar nome ou e-mail"
              className="w-full min-w-0 bg-transparent text-sm text-nect-white outline-none placeholder:text-nect-gray"
            />
          </label>
          <button
            type="button"
            onClick={exportarCsv}
            disabled={exportando}
            title="Exportar lista em CSV"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-nect-border bg-white/5 px-4 py-2 text-sm font-semibold text-nect-white transition-colors hover:bg-white/10 disabled:opacity-60"
          >
            {exportando ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            <span className="hidden sm:inline">CSV</span>
          </button>
        </div>
      </div>

      {participantes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-nect-border px-6 py-10 text-center text-sm text-nect-gray">
          Ninguém encontrado para &ldquo;{buscaAplicada}&rdquo;.
        </p>
      ) : (
        <>
          {/* Mobile: lista empilhada, para nome e e-mail não ficarem cortados numa tabela que rola de lado. */}
          <ul className="divide-y divide-nect-border overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70 md:hidden">
            {participantes.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-semibold text-nect-white">{p.usuario.name}</p>
                  <p className="mt-0.5 break-all text-sm text-nect-gray">{p.usuario.email}</p>
                  <p className="mt-1.5 text-xs text-nect-gray">Inscrito em {dataInscricao.format(new Date(p.createdAt))}</p>
                </div>
                {botaoPresenca(p, true)}
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70 md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-nect-border bg-nect-bg/60 text-xs uppercase tracking-wide text-nect-gray">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Participante</th>
                  <th className="px-6 py-3.5 font-semibold">E-mail</th>
                  <th className="px-6 py-3.5 font-semibold">Inscrito em</th>
                  <th className="px-6 py-3.5 text-right font-semibold">Presença</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nect-border">
                {participantes.map((p) => (
                  <tr key={p.id} className="transition-colors duration-150 hover:bg-white/[0.03]">
                    <td className="px-6 py-4 font-semibold text-nect-white">{p.usuario.name}</td>
                    <td className="break-all px-6 py-4 text-nect-gray">{p.usuario.email}</td>
                    <td className="whitespace-nowrap px-6 py-4 tabular-nums text-nect-gray">
                      {dataInscricao.format(new Date(p.createdAt))}
                    </td>
                    <td className="px-6 py-3 text-right">
                      {botaoPresenca(p)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {pagina.atual < pagina.total && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={carregarMais}
            disabled={carregandoMais}
            className="cursor-pointer rounded-full border border-nect-violet px-6 py-2.5 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {carregandoMais ? 'Carregando...' : `Carregar mais (${pagina.registros - participantes.length} restantes)`}
          </button>
        </div>
      )}
    </>
  )
}
