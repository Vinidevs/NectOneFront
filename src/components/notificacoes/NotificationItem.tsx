'use client'

import Link from 'next/link'
import {
  Bell,
  CalendarClock,
  CalendarX2,
  CheckCircle2,
  PartyPopper,
  PencilLine,
  Sparkles,
  Star,
  Ticket,
  type LucideIcon,
} from 'lucide-react'
import type { NotificationData } from '@/api/notifications'
import { cn } from '@/lib/utils'

const ICONES: Record<string, { icone: LucideIcon; cor: string }> = {
  inscricao: { icone: Ticket, cor: 'text-nect-violet' },
  lembrete: { icone: CalendarClock, cor: 'text-nect-lilac' },
  evento_alterado: { icone: PencilLine, cor: 'text-nect-lilac' },
  evento_cancelado: { icone: CalendarX2, cor: 'text-nect-coral' },
  novo_evento_comunidade: { icone: Sparkles, cor: 'text-nect-violet' },
  avaliar_evento: { icone: Star, cor: 'text-nect-coral' },
  nova_avaliacao: { icone: Star, cor: 'text-nect-coral' },
  checkin: { icone: CheckCircle2, cor: 'text-nect-violet' },
  vaga_liberada: { icone: PartyPopper, cor: 'text-nect-coral' },
}

const relativo = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' })

/** "agora", "há 5 minutos", "ontem"... e a data depois de uma semana. */
export function tempoRelativo(iso: string) {
  const segundos = Math.round((new Date(iso).getTime() - Date.now()) / 1000)
  const abs = Math.abs(segundos)
  if (abs < 60) return 'agora'
  if (abs < 3600) return relativo.format(Math.round(segundos / 60), 'minute')
  if (abs < 86400) return relativo.format(Math.round(segundos / 3600), 'hour')
  if (abs < 7 * 86400) return relativo.format(Math.round(segundos / 86400), 'day')
  return dataCurta.format(new Date(iso))
}

interface NotificationItemProps {
  notificacao: NotificationData
  onAbrir: (n: NotificationData) => void
  compacto?: boolean
}

export function NotificationItem({ notificacao, onAbrir, compacto }: NotificationItemProps) {
  const { icone: Icone, cor } = ICONES[notificacao.tipo] ?? { icone: Bell, cor: 'text-nect-gray' }
  const naoLida = !notificacao.lidaEm

  const conteudo = (
    <>
      <span className={cn('mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-nect-border bg-nect-bg', cor)}>
        <Icone className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span className={cn('text-sm leading-snug', naoLida ? 'font-semibold text-nect-white' : 'font-medium text-nect-white/80')}>
            {notificacao.titulo}
          </span>
          <span className="shrink-0 pt-0.5 text-[11px] text-nect-gray">{tempoRelativo(notificacao.createdAt)}</span>
        </span>
        <span className={cn('mt-0.5 block text-xs leading-relaxed text-nect-gray', compacto && 'line-clamp-2')}>
          {notificacao.mensagem}
        </span>
      </span>
      {naoLida && <span className="mt-2 size-2 shrink-0 rounded-full bg-nect-coral" aria-label="Não lida" />}
    </>
  )

  const classe = cn(
    'flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-white/[0.04]',
    naoLida && 'bg-nect-violet/[0.06]',
  )

  return notificacao.link ? (
    <Link href={notificacao.link} onClick={() => onAbrir(notificacao)} className={classe}>
      {conteudo}
    </Link>
  ) : (
    <button type="button" onClick={() => onAbrir(notificacao)} className={classe}>
      {conteudo}
    </button>
  )
}
