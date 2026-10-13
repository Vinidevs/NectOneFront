'use client'
import { CalendarDays } from 'lucide-react'
import type { ReactNode } from 'react'

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-nect-bg text-nect-white">
      <header className="border-b border-nect-border px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center gap-2">
          <CalendarDays className="size-5 text-nect-violet" />
          <span className="text-sm font-semibold tracking-wide">NectOne</span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
    </div>
  )
}
