'use client'

import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'gradient' | 'outline' | 'link'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  isLoading?: boolean
  children: ReactNode
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-nect-violet text-white hover:bg-nect-violet',
  secondary: 'bg-nect-card text-white hover:bg-nect-border border border-nect-border',
  ghost: 'bg-transparent text-nect-white hover:bg-nect-card/40 hover:text-white',
  gradient: 'bg-brand-gradient text-white shadow-lg shadow-nect-violet/20 hover:opacity-95 active:scale-[0.98]',
  outline: 'border border-nect-border bg-transparent text-nect-white hover:bg-nect-card/50 hover:border-nect-violet/40',
  link: 'bg-transparent text-nect-gray hover:text-white underline-offset-4 hover:underline p-0 h-auto font-normal',
}

export function Button({
  variant = 'gradient',
  isLoading,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-medium font-heading transition-all duration-200 hover:-translate-y-px active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-nect-violet focus:ring-offset-2 focus:ring-offset-nect-bg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0',
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="h-4 w-4 animate-spin text-current" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Carregando...
        </span>
      ) : (
        children
      )}
    </button>
  )
}