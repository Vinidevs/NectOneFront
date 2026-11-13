'use client'

import { useEffect, useRef, useState } from 'react'
import { CalendarPlus, Check, Download, Link2, Share2 } from 'lucide-react'
import { useToast } from '@/components/ui/ToastProvider'
import type { EventData } from '@/api/events'

/** O evento não tem horário de término; a agenda recebe um bloco de 2 horas. */
const DURACAO_PADRAO = 2 * 60 * 60 * 1000

/** 2026-11-20T19:00:00.000Z → 20261120T190000Z (formato de data do iCalendar). */
function dataIcs(data: Date) {
  return data.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function escaparIcs(texto: string) {
  return texto.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

function localCompleto(evento: Pick<EventData, 'local' | 'endereco'>) {
  return evento.endereco ? `${evento.endereco}, ${evento.local}` : evento.local
}

function linkGoogleAgenda(evento: EventData, url: string) {
  const inicio = new Date(evento.dataHora)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: evento.titulo,
    dates: `${dataIcs(inicio)}/${dataIcs(new Date(inicio.getTime() + DURACAO_PADRAO))}`,
    details: `${evento.descricao}\n\n${url}`,
    location: localCompleto(evento),
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

function baixarIcs(evento: EventData, url: string) {
  const inicio = new Date(evento.dataHora)
  const conteudo = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NectOne//Eventos//PT-BR',
    'BEGIN:VEVENT',
    `UID:${evento.id}@nectone`,
    `DTSTAMP:${dataIcs(new Date())}`,
    `DTSTART:${dataIcs(inicio)}`,
    `DTEND:${dataIcs(new Date(inicio.getTime() + DURACAO_PADRAO))}`,
    `SUMMARY:${escaparIcs(evento.titulo)}`,
    `DESCRIPTION:${escaparIcs(`${evento.descricao}\n\n${url}`)}`,
    `LOCATION:${escaparIcs(localCompleto(evento))}`,
    `URL:${url}`,
    // Alarme 1 dia antes, para quem importa no celular.
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escaparIcs(evento.titulo)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  const blob = new Blob([conteudo], { type: 'text/calendar;charset=utf-8' })
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = `${evento.titulo.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.ics`
  a.click()
  URL.revokeObjectURL(href)
}

const botao =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-nect-border bg-white/5 px-4 py-2 text-sm font-medium text-nect-white transition-colors duration-200 hover:bg-white/10'

/** `bloco`: os dois botões dividem a largura (caixa do ingresso), com rótulos curtos. */
export function EventShareActions({ evento, bloco = false }: { evento: EventData; bloco?: boolean }) {
  const { addToast } = useToast()
  const [agendaAberta, setAgendaAberta] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!agendaAberta) return
    const fechar = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setAgendaAberta(false)
    }
    document.addEventListener('mousedown', fechar)
    document.addEventListener('keydown', fechar)
    return () => {
      document.removeEventListener('mousedown', fechar)
      document.removeEventListener('keydown', fechar)
    }
  }, [agendaAberta])

  const url = () => window.location.href.split('#')[0]

  async function compartilhar() {
    // Celular: folha de compartilhamento nativa. Desktop: copia o link.
    if (navigator.share) {
      try {
        await navigator.share({ title: evento.titulo, text: `${evento.titulo} no NectOne`, url: url() })
        return
      } catch (error) {
        if ((error as DOMException).name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url())
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
      addToast({ type: 'success', title: 'Link copiado', description: 'Cole onde quiser para divulgar o evento.' })
    } catch {
      addToast({ type: 'error', title: 'Não foi possível copiar', description: 'Copie o endereço direto da barra do navegador.' })
    }
  }

  const encerrado = new Date(evento.dataHora).getTime() < Date.now()

  return (
    <div className={bloco ? 'grid grid-cols-2 gap-2' : 'flex flex-wrap gap-2'}>
      {!encerrado && evento.status === 'published' && (
        <div ref={ref} className="relative">
          <button
            type="button"
            onClick={() => setAgendaAberta((v) => !v)}
            aria-expanded={agendaAberta}
            className={bloco ? `${botao} w-full justify-center` : botao}
          >
            <CalendarPlus className="size-4 text-nect-violet" />
            {bloco ? 'Agenda' : 'Adicionar à agenda'}
          </button>
          {agendaAberta && (
            <div className="absolute left-0 top-12 z-20 w-56 overflow-hidden rounded-2xl border border-nect-border bg-nect-card shadow-2xl motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 duration-150">
              <a
                href={linkGoogleAgenda(evento, url())}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setAgendaAberta(false)}
                className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm text-nect-white transition-colors hover:bg-white/5"
              >
                <Link2 className="size-4 text-nect-violet" />
                Google Agenda
              </a>
              <button
                type="button"
                onClick={() => {
                  baixarIcs(evento, url())
                  setAgendaAberta(false)
                }}
                className="flex w-full cursor-pointer items-center gap-2 px-4 py-3 text-left text-sm text-nect-white transition-colors hover:bg-white/5"
              >
                <Download className="size-4 text-nect-violet" />
                Outlook, Apple (.ics)
              </button>
            </div>
          )}
        </div>
      )}
      <button type="button" onClick={compartilhar} className={bloco ? `${botao} w-full justify-center` : botao}>
        {copiado ? <Check className="size-4 text-nect-violet" /> : <Share2 className="size-4 text-nect-violet" />}
        {copiado ? 'Link copiado' : 'Compartilhar'}
      </button>
    </div>
  )
}
