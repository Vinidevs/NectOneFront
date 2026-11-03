'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';

// Glow de fundo bem discreto (reaproveita as keyframes globais de orb-drift) —
// só ambiência, nunca sobreposto ao conteúdo (fica atrás, com z-0).
function AmbientGlow() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div className="motion-safe:animate-orb-drift-a absolute -left-32 top-0 size-[28rem] rounded-full bg-nect-violet/10 blur-[120px]" />
      <div className="motion-safe:animate-orb-drift-b absolute -right-20 bottom-0 size-[32rem] rounded-full bg-nect-coral/10 blur-[120px]" />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  // Layout persistente entre /eventos e /meus-eventos: sidebar/bottom nav não remontam
  // a cada navegação, só o conteúdo (key={pathname}) troca com uma transição leve.
  const pathname = usePathname();

  return (
    <div className="relative min-h-screen bg-nect-bg">
      <AmbientGlow />

      <Sidebar />
      <BottomNav />

      <main className="relative z-10 min-h-screen md:ml-64">
        <div
          key={pathname}
          className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-300"
        >
          {children}
        </div>
      </main>
    </div>
  );
}
