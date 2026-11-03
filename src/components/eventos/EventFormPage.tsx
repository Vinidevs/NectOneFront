'use client'

import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

/**
 * Moldura das telas de criar/editar evento, seguindo o protótipo
 * `nectone-evento-form.html`: header fixo no topo com voltar + título e o
 * conteúdo num container de 4xl.
 */
export function EventFormPage({
  title,
  backHref,
  children,
}: {
  title: string
  backHref: string
  children: ReactNode
}) {
  return (
    <div className="pb-24">
      <header className="sticky top-0 z-20 border-b border-nect-border bg-nect-bg/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-4xl items-center gap-3 px-5">
          <Link
            href={backHref}
            className="flex cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors duration-200 hover:text-nect-white"
          >
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
          <h1 className="ml-2 font-heading text-lg font-extrabold text-nect-white">{title}</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pt-8">{children}</main>
    </div>
  )
}
