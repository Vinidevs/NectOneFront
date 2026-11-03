'use client'

import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

type ConfirmModalVariant = 'danger' | 'default'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  description: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: ConfirmModalVariant
  isLoading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'default',
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  // Fecha com ESC (padrão de UX), mas não durante loading (evita double-submit)
  useEffect(() => {
    if (!isOpen) return

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onCancel()
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, isLoading, onCancel])

  // Trava o scroll do body enquanto o modal está aberto
  useEffect(() => {
    if (!isOpen) return

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  const isDanger = variant === 'danger'

  // Portal no body: o <main> do AppShell anima com transform, e um `fixed`
  // dentro dele passaria a se posicionar relativo ao main, não à viewport.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!isLoading) onCancel()
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[24px] border border-nect-border bg-nect-card p-6 shadow-2xl motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <div className="flex items-start gap-3">
          {isDanger && (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-nect-coral/10 text-nect-coral">
              <AlertTriangle className="size-5" />
            </span>
          )}
          <div className="flex-1">
            <h3
              id="confirm-modal-title"
              className="font-heading text-xl font-extrabold text-nect-white"
            >
              {title}
            </h3>
            <div className="mt-2 text-sm text-nect-gray">{description}</div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold text-nect-gray transition-colors duration-200 hover:text-nect-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              'cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold text-nect-white transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50',
              isDanger
                ? 'bg-nect-coral shadow-lg shadow-nect-coral/20 hover:bg-nect-coral/90'
                : 'bg-nect-violet shadow-lg shadow-nect-violet/20 hover:bg-nect-violet/90',
            )}
          >
            {isLoading ? 'Aguarde...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}