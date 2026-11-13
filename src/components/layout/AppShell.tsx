'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BrandMark } from '@/components/ui/BrandMark'
import { NotificationBell } from '@/components/notificacoes/NotificationBell'
import { NotificationsProvider } from '@/contexts/NotificationsContext'
import { routes } from '@/lib/routes'
import { AccountMenu } from './AccountMenu'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'

// Glow de fundo bem discreto (reaproveita as keyframes globais de orb-drift) —
// só ambiência, nunca sobreposto ao conteúdo (fica atrás, com z-0).
function AmbientGlow() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div className="motion-safe:animate-orb-drift-a absolute -left-32 top-0 size-[28rem] rounded-full bg-nect-violet/10 blur-[120px]" />
      <div className="motion-safe:animate-orb-drift-b absolute -right-20 bottom-0 size-[32rem] rounded-full bg-nect-coral/10 blur-[120px]" />
    </div>
  )
}

/** Topo do celular: a Sidebar some abaixo de md, então logo e conta moram aqui. */
function MobileTopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-nect-border/70 bg-nect-bg/80 px-5 backdrop-blur-xl md:hidden">
      <Link
        href={routes.eventos.lista}
        aria-label="NectOne, ir para eventos"
        className="cursor-pointer"
      >
        <BrandMark className="h-6 self-center" />
      </Link>
      <div className="flex items-center gap-2">
        <NotificationBell alinhamento="esquerda" />
        <AccountMenu />
      </div>
    </header>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  // Layout persistente entre as telas do app: sidebar/bottom nav não remontam
  // a cada navegação, só o conteúdo (key={pathname}) troca com uma transição leve.
  const pathname = usePathname()

  return (
    <NotificationsProvider>
      <div className="relative min-h-screen bg-nect-bg">
        <AmbientGlow />

        <Sidebar />
        <BottomNav />

        {/* pb no celular para o fim da página não ficar escondido atrás da BottomNav. */}
        <main className="relative z-10 min-h-screen pb-[calc(5rem+env(safe-area-inset-bottom))] md:ml-64 md:pb-0">
          <MobileTopBar />
          <div
            key={pathname}
            className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-300"
          >
            {children}
          </div>
        </main>
      </div>
    </NotificationsProvider>
  )
}
