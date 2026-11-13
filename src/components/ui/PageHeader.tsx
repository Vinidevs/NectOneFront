import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  /** Selo pequeno acima do título ("Descubra", "Organizador"). */
  eyebrow?: { icone: LucideIcon; texto: string }
  titulo: ReactNode
  descricao?: ReactNode
  /** Botões à direita no desktop, embaixo no celular. */
  acoes?: ReactNode
  className?: string
}

/**
 * Cabeçalho comum das páginas do app: selo, título em Manrope com o destaque
 * em gradiente da marca, descrição e ações. Mantém o mesmo ritmo vertical em
 * todas as telas.
 */
export function PageHeader({ eyebrow, titulo, descricao, acoes, className }: PageHeaderProps) {
  const Icone = eyebrow?.icone
  return (
    <header className={cn('flex flex-col gap-5 md:flex-row md:items-end md:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && Icone && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-nect-violet/25 bg-nect-violet/10 px-3 py-1 text-xs font-semibold text-nect-lilac">
            <Icone className="size-3.5" />
            {eyebrow.texto}
          </span>
        )}
        <h1 className={cn('font-heading text-3xl font-extrabold leading-[1.1] tracking-tight md:text-[2.75rem]', eyebrow && 'mt-4')}>
          {titulo}
        </h1>
        {descricao && <p className="mt-3 max-w-xl text-sm leading-relaxed text-nect-gray md:text-base">{descricao}</p>}
      </div>
      {acoes && <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">{acoes}</div>}
    </header>
  )
}

/** Destaque do título no gradiente da marca. */
export function Destaque({ children }: { children: ReactNode }) {
  return <span className="text-brand-gradient">{children}</span>
}
