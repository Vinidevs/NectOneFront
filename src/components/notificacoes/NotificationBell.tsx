'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell, CheckCheck, Loader2 } from 'lucide-react'
import { listNotifications, type NotificationData } from '@/api/notifications'
import { useAuth } from '@/contexts/AuthContext'
import { useNotifications } from '@/contexts/NotificationsContext'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils'
import { NotificationItem } from './NotificationItem'

/**
 * Sino com o número de não lidas e um painel com as mais recentes. `alinhamento`
 * escolhe para que lado o painel abre (na Sidebar abre para a direita, no topo
 * do celular para a esquerda).
 */
export function NotificationBell({ alinhamento = 'direita' }: { alinhamento?: 'direita' | 'esquerda' }) {
  const { isAuthenticated } = useAuth()
  const { naoLidas, marcarLida, marcarTodasLidas } = useNotifications()
  const [aberto, setAberto] = useState(false)
  const [itens, setItens] = useState<NotificationData[] | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!aberto) return
    let ativo = true
    listNotifications({ pageSize: 8 })
      .then(({ data }) => ativo && setItens(data.data))
      .catch(() => ativo && setItens([]))

    const fechar = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('mousedown', fechar)
    document.addEventListener('keydown', fechar)
    return () => {
      ativo = false
      document.removeEventListener('mousedown', fechar)
      document.removeEventListener('keydown', fechar)
    }
  }, [aberto])

  if (!isAuthenticated) return null

  async function abrir(n: NotificationData) {
    setAberto(false)
    if (!n.lidaEm) await marcarLida(n.id).catch(() => {})
  }

  async function lerTodas() {
    await marcarTodasLidas().catch(() => {})
    setItens((atual) => atual?.map((n) => ({ ...n, lidaEm: n.lidaEm ?? new Date().toISOString() })) ?? null)
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-label={naoLidas ? `Notificações, ${naoLidas} não lidas` : 'Notificações'}
        className={cn(
          'relative grid size-9 cursor-pointer place-items-center rounded-full border border-nect-border text-nect-gray transition-colors duration-200 hover:bg-white/5 hover:text-nect-white',
          aberto && 'bg-white/5 text-nect-white',
        )}
      >
        <Bell className="size-[18px]" />
        {naoLidas > 0 && (
          <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-nect-coral px-1 text-[10px] font-bold leading-none text-nect-white ring-2 ring-nect-bg">
            {naoLidas > 9 ? '9+' : naoLidas}
          </span>
        )}
      </button>

      {aberto && (
        <div
          role="dialog"
          aria-label="Notificações recentes"
          className={cn(
            'absolute top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-nect-border bg-nect-card shadow-2xl motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 duration-150',
            alinhamento === 'direita' ? 'left-0' : 'right-0',
          )}
        >
          <div className="flex items-center justify-between border-b border-nect-border px-4 py-3">
            <p className="font-heading text-sm font-extrabold text-nect-white">Notificações</p>
            {naoLidas > 0 && (
              <button
                type="button"
                onClick={lerTodas}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-nect-lilac transition-colors hover:text-nect-white"
              >
                <CheckCheck className="size-3.5" />
                Marcar todas como lidas
              </button>
            )}
          </div>

          <div className="max-h-[min(26rem,60vh)] overflow-y-auto">
            {itens === null ? (
              <div className="grid place-items-center py-10 text-nect-gray">
                <Loader2 className="size-5 animate-spin" />
              </div>
            ) : itens.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <Bell className="mx-auto size-6 text-nect-gray" />
                <p className="mt-2 text-sm text-nect-gray">Nada por aqui ainda. Avisos de inscrição, lembretes e novidades aparecem neste lugar.</p>
              </div>
            ) : (
              <div className="divide-y divide-nect-border">
                {itens.map((n) => (
                  <NotificationItem key={n.id} notificacao={n} onAbrir={abrir} compacto />
                ))}
              </div>
            )}
          </div>

          <Link
            href={routes.notificacoes}
            onClick={() => setAberto(false)}
            className="block cursor-pointer border-t border-nect-border px-4 py-3 text-center text-sm font-semibold text-nect-lilac transition-colors hover:bg-white/5 hover:text-nect-white"
          >
            Ver todas
          </Link>
        </div>
      )}
    </div>
  )
}
