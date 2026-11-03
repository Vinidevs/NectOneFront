'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CalendarPlus, CalendarX2, ChevronRight } from 'lucide-react'
import { listMyEvents, type EventData } from '@/api/events'
import { routes } from '@/lib/routes'

const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

/**
 * Eventos vinculados à comunidade, na gestão do dono. Como o evento só pode ser
 * vinculado a comunidade do próprio organizador, todos eles estão em
 * GET /events/mine (inclusive rascunhos e encerrados, que o detalhe público da
 * comunidade não mostra); o filtro por comunidade é feito aqui.
 */
export function EventosDaComunidade({ comunidadeId }: { comunidadeId: string }) {
  const [eventos, setEventos] = useState<EventData[] | null>(null)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    let active = true
    listMyEvents({ page: 1, pageSize: 100 })
      .then(({ data }) => active && setEventos(data.data.filter((e) => e.comunidadeId === comunidadeId)))
      .catch(() => active && setErro(true))
    return () => {
      active = false
    }
  }, [comunidadeId])

  const criar = (
    <Link
      href={routes.eventos.criarNaComunidade(comunidadeId)}
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
    >
      <CalendarPlus className="size-4" />
      Criar evento nesta comunidade
    </Link>
  )

  if (erro) {
    return (
      <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-12 text-center text-sm text-nect-gray">
        Não foi possível carregar os eventos. Tente novamente em instantes.
      </div>
    )
  }

  if (eventos === null) {
    return (
      <div className="grid animate-pulse gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-[76px] rounded-2xl border border-nect-border bg-nect-card/70" />
        ))}
      </div>
    )
  }

  if (eventos.length === 0) {
    return (
      <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-16 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-nect-border bg-nect-bg text-nect-violet">
          <CalendarX2 className="size-5" />
        </span>
        <p className="mt-4 font-heading text-lg font-extrabold text-nect-white">Nenhum evento vinculado</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-nect-gray">
          Crie um evento já vinculado a esta comunidade, ou vincule um existente pelo campo "Comunidade" ao editá-lo.
        </p>
        <div className="mt-5">{criar}</div>
      </div>
    )
  }

  const agora = Date.now()

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-nect-gray">
          {eventos.length} evento{eventos.length !== 1 ? 's' : ''} vinculado{eventos.length !== 1 ? 's' : ''}
        </p>
        {criar}
      </div>

      <ul className="grid gap-3">
        {eventos.map((evento) => {
          const encerrado = new Date(evento.dataHora).getTime() < agora
          return (
            <li key={evento.id}>
              <Link
                href={routes.gestaoEvento(evento.id)}
                className="group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-nect-border bg-nect-card/70 p-4 transition-colors duration-200 hover:border-nect-violet/50"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-nect-gray">
                    <span>{dataCurta.format(new Date(evento.dataHora))}</span>
                    {evento.status === 'draft' && (
                      <span className="rounded-full border border-nect-coral/30 bg-nect-coral/10 px-2 py-0.5 font-medium text-nect-coral">
                        Rascunho
                      </span>
                    )}
                    {encerrado && (
                      <span className="rounded-full border border-nect-border px-2 py-0.5 font-medium">Encerrado</span>
                    )}
                  </div>
                  <p className="mt-1 truncate font-heading text-base font-bold text-nect-white">{evento.titulo}</p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-nect-gray transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-nect-lilac" />
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
