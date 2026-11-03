'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { BrandPanel } from '@/components/ui/BrandPanel';
import { DecorativeBackground } from '@/components/ui/DecorativeBackground';

export function AuthLayout({ children }: { children: ReactNode }) {
  // Layout persistente entre as rotas de autenticação (ver layout.tsx da seção):
  // o painel/fundo não remonta a cada navegação, só o conteúdo do meio troca.
  const pathname = usePathname();

  return (
    <main className="grid min-h-screen grid-cols-1 bg-nect-bg md:grid-cols-[42%_1fr]">
      {/* Coluna 1: Painel de marca completo (oculto no mobile, visível no desktop) */}
      <div className="relative hidden overflow-hidden border-r border-nect-border bg-[#0b0714] p-10 md:flex md:flex-col md:justify-between">
        <DecorativeBackground />
        <div className="relative z-10">
          <BrandPanel />
        </div>
        <p className="relative z-10 text-xs text-nect-gray">
          © 2026 NectOne — organização e descoberta de eventos e comunidades.
        </p>
      </div>

      {/* Faixa compacta de marca (só no mobile, some no desktop) */}
      <div className="relative overflow-hidden border-b border-nect-border bg-[#0b0714] px-6 py-8 md:hidden">
        <DecorativeBackground />
        <div className="relative z-10">
          <BrandPanel compact />
        </div>
      </div>

      {/* Coluna 2: Área do Formulário. key={pathname} faz só essa parte animar ao trocar de tela. */}
      <div className="flex w-full items-center justify-center p-4 md:p-8">
        <div
          key={pathname}
          className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 w-full max-w-md duration-300"
        >
          {children}
        </div>
      </div>
    </main>
  );
}
