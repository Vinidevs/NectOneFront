'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell, LogIn, LogOut, UserPlus } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { iniciais } from '@/lib/formatters'
import { routes } from '@/lib/routes'
import { useNavItemsForaDaBottomNav } from './navItems'

/**
 * Conta no topo do celular, onde a Sidebar não aparece: avatar com menu (nome,
 * papel, sair) para quem está logado, ou o atalho de entrar para o visitante.
 */
export function AccountMenu() {
  const { user, status, isOrganizer, logout } = useAuth()
  const extras = useNavItemsForaDaBottomNav()
  const [aberto, setAberto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!aberto) return
    const fechar = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('mousedown', fechar)
    document.addEventListener('keydown', fechar)
    return () => {
      document.removeEventListener('mousedown', fechar)
      document.removeEventListener('keydown', fechar)
    }
  }, [aberto])

  if (status === 'loading') return <span className="size-9 animate-pulse rounded-full bg-white/5" />

  if (!user) {
    return (
      <Link
        href={routes.autenticacao.login}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-gradient px-4 py-2 text-xs font-semibold text-nect-white shadow-md shadow-nect-violet/25"
      >
        <LogIn className="size-3.5" />
        Entrar
      </Link>
    )
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label="Abrir menu da conta"
        className="grid size-9 cursor-pointer place-items-center rounded-full bg-brand-gradient font-heading text-xs font-bold text-nect-white ring-2 ring-transparent transition-shadow duration-200 hover:ring-nect-violet/40"
      >
        {iniciais(user.name)}
      </button>

      {aberto && (
        <div
          role="menu"
          className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-nect-border bg-nect-card shadow-2xl motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 duration-150"
        >
          <div className="border-b border-nect-border px-4 py-3">
            <p className="truncate text-sm font-semibold text-nect-white">{user.name}</p>
            <p className="truncate text-xs text-nect-gray">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-nect-violet/15 px-2 py-0.5 text-[11px] font-semibold text-nect-lilac">
              {isOrganizer ? 'Organizador' : 'Participante'}
            </span>
          </div>
          {[...extras, { href: routes.notificacoes, label: 'Notificações', icon: Bell }].map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              role="menuitem"
              onClick={() => setAberto(false)}
              className="flex w-full cursor-pointer items-center gap-2 px-4 py-3 text-sm font-medium text-nect-white transition-colors hover:bg-white/5"
            >
              <Icon className="size-4 text-nect-violet" />
              {label}
            </Link>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={logout}
            className="flex w-full cursor-pointer items-center gap-2 border-t border-nect-border px-4 py-3 text-sm font-medium text-nect-coral transition-colors hover:bg-nect-coral/10"
          >
            <LogOut className="size-4" />
            Sair da conta
          </button>
        </div>
      )}
    </div>
  )
}

/** Bloco do visitante no rodapé da Sidebar (desktop). */
export function VisitorCard() {
  return (
    <div className="mx-3 mb-4 rounded-2xl border border-nect-border bg-black/20 p-4">
      <p className="font-heading text-sm font-bold text-nect-white">Participe do NectOne</p>
      <p className="mt-1 text-xs leading-relaxed text-nect-gray">
        Entre para se inscrever em eventos e seguir comunidades.
      </p>
      <div className="mt-3 grid gap-2">
        <Link
          href={routes.autenticacao.login}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand-gradient py-2 text-xs font-semibold text-nect-white"
        >
          <LogIn className="size-3.5" />
          Entrar
        </Link>
        <Link
          href={routes.autenticacao.cadastro}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-nect-border py-2 text-xs font-semibold text-nect-white transition-colors hover:bg-white/5"
        >
          <UserPlus className="size-3.5" />
          Criar conta
        </Link>
      </div>
    </div>
  )
}
