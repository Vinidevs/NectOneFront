'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import axios from 'axios'
import { ArrowLeft, Users } from 'lucide-react'
import { listParticipants, type Participant, type ParticipantsResponse } from '@/api/registrations'
import { OrganizerRoute } from '@/components/auth/OrganizerRoute'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import { useToast } from '@/components/ui/ToastProvider'
import { routes } from '@/lib/routes'

const PAGE_SIZE = 50

type LoadStatus = 'loading' | 'ready' | 'forbidden' | 'not-found' | 'error'

const dataInscricao = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const dataEvento = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' })

export default function ParticipantesPage() {
  return (
    <OrganizerRoute>
      <Participantes />
    </OrganizerRoute>
  )
}

function SkeletonTabela() {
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

function VoltarLink() {
  return (
    <Link
      href={routes.meusEventos}
      className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
    >
      Voltar para meus eventos
    </Link>
  )
}

function Participantes() {
  const params = useParams<{ id: string }>()
  const { addToast } = useToast()

  const [resposta, setResposta] = useState<ParticipantsResponse | null>(null)
  const [participantes, setParticipantes] = useState<Participant[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [carregandoMais, setCarregandoMais] = useState(false)

  const buscar = useCallback(
    async (page: number) => {
      const { data } = await listParticipants(params.id, { page, pageSize: PAGE_SIZE })
      setResposta(data)
      setParticipantes((atuais) => (page === 1 ? data.data : [...atuais, ...data.data]))
    },
    [params.id],
  )

  useEffect(() => {
    let active = true
    setStatus('loading')

    buscar(1)
      .then(() => active && setStatus('ready'))
      .catch((error) => {
        if (!active) return
        const codigo = axios.isAxiosError(error) ? error.response?.status : undefined
        setStatus(codigo === 403 ? 'forbidden' : codigo === 404 ? 'not-found' : 'error')
      })

    return () => {
      active = false
    }
  }, [buscar])

  async function carregarMais() {
    if (!resposta || carregandoMais) return
    setCarregandoMais(true)
    try {
      await buscar(resposta.page + 1)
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

  if (status === 'forbidden') {
    return (
      <EventStateMessage
        title="Acesso restrito"
        description="Somente o organizador dono deste evento pode ver a lista de participantes."
      >
        <VoltarLink />
      </EventStateMessage>
    )
  }

  if (status === 'not-found') {
    return (
      <EventStateMessage
        title="Evento não encontrado"
        description="O evento não existe ou foi removido."
      >
        <VoltarLink />
      </EventStateMessage>
    )
  }

  if (status === 'error') {
    return (
      <EventStateMessage
        title="Não foi possível carregar os participantes"
        description="Tente novamente em instantes."
      >
        <VoltarLink />
      </EventStateMessage>
    )
  }

  const evento = resposta?.evento
  const total = resposta?.total ?? 0
  const capacidade = evento?.capacidade ?? null
  const ocupacao = capacidade ? Math.min(Math.round((total / capacidade) * 100), 100) : null
  const temMais = resposta ? resposta.page < resposta.totalPages : false

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:pt-14">
      <Link
        href={routes.meusEventos}
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors duration-200 hover:text-nect-white"
      >
        <ArrowLeft className="size-4" />
        Voltar para meus eventos
      </Link>

      <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="font-heading text-3xl font-extrabold md:text-4xl">
            Lista de <span className="text-nect-violet">participantes</span>
          </h1>
          {evento ? (
            <p className="mt-1 text-sm text-nect-gray">
              <Link
                href={routes.eventos.detalhe(evento.id)}
                className="cursor-pointer font-semibold text-nect-lilac underline underline-offset-2 transition-colors duration-200 hover:text-nect-white"
              >
                {evento.titulo}
              </Link>
              {' · '}
              {dataEvento.format(new Date(evento.dataHora))}
            </p>
          ) : (
            <div className="mt-2 h-4 w-56 animate-pulse rounded bg-white/5" />
          )}
        </div>

        {status === 'ready' && (
          <div className="flex shrink-0 items-center gap-6 rounded-2xl border border-nect-border bg-nect-card/70 px-5 py-3">
            <div>
              <span className="block text-xs text-nect-gray">Inscritos</span>
              <span className="font-heading text-xl font-extrabold text-nect-white">
                {capacidade ? `${total}/${capacidade}` : total}
              </span>
            </div>
            {ocupacao !== null && (
              <div className="min-w-28 border-l border-nect-border pl-6">
                <span className="block text-xs text-nect-gray">Ocupação</span>
                <span className="font-heading text-xl font-extrabold text-nect-violet">{ocupacao}%</span>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                  <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${ocupacao}%` }} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <section className="mt-8">
        {status === 'loading' ? (
          <SkeletonTabela />
        ) : participantes.length === 0 ? (
          <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-16 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-nect-border bg-nect-bg text-nect-violet">
              <Users className="size-5" />
            </span>
            <p className="mt-4 font-heading text-lg font-extrabold text-nect-white">Nenhum inscrito até o momento</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-nect-gray">
              Assim que alguém se inscrever no evento, a pessoa aparece nesta lista.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile: lista empilhada, para nome e e-mail não ficarem cortados numa tabela que rola de lado. */}
            <ul className="divide-y divide-nect-border overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70 md:hidden">
              {participantes.map((p) => (
                <li key={p.id} className="px-5 py-4">
                  <p className="font-semibold text-nect-white">{p.usuario.name}</p>
                  <p className="mt-0.5 break-all text-sm text-nect-gray">{p.usuario.email}</p>
                  <p className="mt-1.5 text-xs text-nect-gray">
                    Inscrito em {dataInscricao.format(new Date(p.createdAt))}
                  </p>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70 md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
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
                        <td className="whitespace-nowrap px-6 py-4 font-semibold text-nect-white">{p.usuario.name}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-nect-gray">{p.usuario.email}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-right text-nect-gray">
                          {dataInscricao.format(new Date(p.createdAt))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {temMais && (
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
        )}
      </section>
    </div>
  )
}
