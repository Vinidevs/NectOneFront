'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

const ROTULOS = ['Péssimo', 'Ruim', 'Ok', 'Bom', 'Excelente']

/** Estrelas só de leitura; aceita média fracionada (4.3 preenche 30% da 5ª). */
export function StarDisplay({ value, size = 'sm', className }: { value: number; size?: 'xs' | 'sm' | 'lg'; className?: string }) {
  const tamanho = size === 'lg' ? 'size-6' : size === 'xs' ? 'size-3.5' : 'size-4'
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`${value.toLocaleString('pt-BR')} de 5 estrelas`}>
      {Array.from({ length: 5 }, (_, i) => {
        const preenchido = Math.max(0, Math.min(1, value - i))
        return (
          <span key={i} className={cn('relative inline-block', tamanho)}>
            <Star className={cn('absolute inset-0 text-nect-border', tamanho)} fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${preenchido * 100}%` }}>
              <Star className={cn('text-nect-coral', tamanho)} fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        )
      })}
    </span>
  )
}

/** Escolha de nota de 1 a 5 com teclado (setas) e mouse, com o rótulo da nota. */
export function StarInput({ value, onChange, disabled }: { value: number; onChange: (nota: number) => void; disabled?: boolean }) {
  const [hover, setHover] = useState(0)
  const exibido = hover || value

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="radiogroup"
        aria-label="Nota de 1 a 5"
        className="flex items-center gap-1"
        onMouseLeave={() => setHover(0)}
      >
        {Array.from({ length: 5 }, (_, i) => {
          const nota = i + 1
          const ativa = nota <= exibido
          return (
            <button
              key={nota}
              type="button"
              role="radio"
              aria-checked={value === nota}
              aria-label={`${nota} ${nota === 1 ? 'estrela' : 'estrelas'}: ${ROTULOS[i]}`}
              // Só a estrela marcada (ou a primeira) entra no Tab; as setas trocam a nota.
              tabIndex={value === nota || (value === 0 && nota === 1) ? 0 : -1}
              disabled={disabled}
              onMouseEnter={() => setHover(nota)}
              onClick={() => onChange(nota)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                  e.preventDefault()
                  onChange(Math.min(5, (value || 0) + 1))
                }
                if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                  e.preventDefault()
                  onChange(Math.max(1, (value || 2) - 1))
                }
              }}
              className="cursor-pointer rounded-md p-0.5 transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-nect-violet disabled:cursor-not-allowed"
            >
              <Star
                className={cn('size-8 transition-colors duration-150', ativa ? 'text-nect-coral' : 'text-nect-border')}
                fill="currentColor"
                strokeWidth={0}
              />
            </button>
          )
        })}
      </div>
      <span className="min-w-20 text-sm font-semibold text-nect-white" aria-live="polite">
        {exibido ? ROTULOS[exibido - 1] : <span className="font-normal text-nect-gray">Toque para avaliar</span>}
      </span>
    </div>
  )
}
