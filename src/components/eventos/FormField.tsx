'use client'

import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Campos do formulário de evento, no estilo do protótipo
 * `nectone-evento-form.html`: rótulo pequeno em cinza acima, campo de canto
 * arredondado sobre o fundo da página e mensagem de erro em coral.
 *
 * É um visual diferente do `TextField` usado nas telas de autenticação (rótulo
 * maior, canto menor) — por isso vive aqui, em `components/eventos`, em vez de
 * sobrescrever o componente compartilhado.
 */
export const fieldClass =
  'w-full rounded-xl border border-nect-border bg-nect-bg px-4 py-3 text-sm text-nect-white outline-none transition-colors duration-150 placeholder:text-nect-gray focus:border-nect-violet disabled:cursor-not-allowed disabled:opacity-50'

export const fieldErrorClass = 'border-nect-coral focus:border-nect-coral'

interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  label: string
  htmlFor?: string
  error?: string
  /** Conteúdo alinhado à direita do rótulo (ex: contador de caracteres). */
  hint?: ReactNode
  children: ReactNode
}

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  children,
  className,
  ...rest
}: FormFieldProps) {
  return (
    <div className={className} {...rest}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-xs text-nect-gray">
          {label}
        </label>
        {hint}
      </div>

      <div className="mt-1.5">{children}</div>

      {error && <p className="mt-1.5 text-xs text-nect-coral">{error}</p>}
    </div>
  )
}

/** Card de apoio da coluna lateral (Ingressos, Publicação). */
export function FormCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-4 rounded-[20px] border border-nect-border bg-nect-card p-5">
      <h2 className="font-heading text-sm font-extrabold text-nect-white">{title}</h2>
      {children}
    </div>
  )
}

export function fieldClasses(temErro?: boolean, extra?: string) {
  return cn(fieldClass, temErro && fieldErrorClass, extra)
}
