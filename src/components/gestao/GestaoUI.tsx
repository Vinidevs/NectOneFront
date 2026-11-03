import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Peças comuns às páginas de gestão do organizador (evento e comunidade). */

export function Indicador({ icone, rotulo, children }: { icone: ReactNode; rotulo: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-2xl border border-nect-border bg-nect-card/70 px-4 py-3.5">
      <span className="flex items-center gap-1.5 text-xs text-nect-gray">
        <span className="text-nect-violet">{icone}</span>
        {rotulo}
      </span>
      <div className="mt-1.5 break-words font-heading text-xl font-extrabold leading-snug text-nect-white">{children}</div>
    </div>
  )
}

/** Barra de abas que rola de lado no celular em vez de quebrar linha. */
export function Abas({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div
      role="tablist"
      aria-label={rotulo}
      className="scrollbar-none -mx-5 mt-10 flex gap-6 overflow-x-auto border-b border-nect-border px-5 md:mx-0 md:px-0"
    >
      {children}
    </div>
  )
}

export function AbaBotao({ ativa, onClick, children }: { ativa: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={ativa}
      onClick={onClick}
      className={cn(
        'relative -mb-px flex shrink-0 cursor-pointer items-center whitespace-nowrap border-b-2 pb-3 text-sm font-semibold transition-colors duration-200',
        ativa ? 'border-nect-violet text-nect-white' : 'border-transparent text-nect-gray hover:text-nect-white',
      )}
    >
      {children}
    </button>
  )
}

export function ContadorAba({ children }: { children: ReactNode }) {
  return <span className="ml-2 rounded-full bg-white/5 px-2 py-0.5 text-xs text-nect-gray">{children}</span>
}

export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-nect-gray">{rotulo}</dt>
      <dd className="mt-1 text-sm text-nect-white">{children}</dd>
    </div>
  )
}

const acaoBase =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200'

/** Classes das ações do cabeçalho (Editar / Ver página pública / Excluir). */
export const acaoGestao = {
  primaria: cn(acaoBase, 'bg-brand-gradient text-nect-white shadow-lg shadow-nect-violet/20 hover:-translate-y-px active:translate-y-0'),
  secundaria: cn(acaoBase, 'border border-nect-border bg-white/5 text-nect-white hover:bg-white/10'),
  perigo: cn(acaoBase, 'border border-nect-coral/30 bg-nect-coral/10 text-nect-coral hover:bg-nect-coral/20'),
}
