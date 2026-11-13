'use client'

import { useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  title: string
  description?: ReactNode
  onClose: () => void
  children: ReactNode
  /** Largura máxima do painel (classe Tailwind). */
  className?: string
}

/**
 * Modal genérico (ingresso, avaliação...). Mesmo esquema do ConfirmModal:
 * portal no body (o <main> anima com transform), ESC e clique fora fecham,
 * e o scroll da página trava enquanto está aberto.
 */
export function Modal({ isOpen, title, description, onClose, children, className }: ModalProps) {
  const titleId = useId()

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-[24px] border border-nect-border bg-nect-card p-6 shadow-2xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 duration-200 sm:rounded-[24px] sm:motion-safe:zoom-in-95 sm:motion-safe:slide-in-from-bottom-0',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 id={titleId} className="font-heading text-xl font-extrabold text-nect-white">
              {title}
            </h3>
            {description && <div className="mt-1 text-sm text-nect-gray">{description}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mr-2 -mt-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-nect-gray transition-colors duration-200 hover:bg-white/5 hover:text-nect-white"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
