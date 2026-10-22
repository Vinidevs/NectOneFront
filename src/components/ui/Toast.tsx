'use client'

import { useEffect } from 'react'
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react'
import { cn } from '@/lib/cn'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastMessage {
  id: string
  title: string
  description?: string
  type?: ToastType
  duration?: number
}

interface ToastProps {
  toast: ToastMessage
  onDismiss: (id: string) => void
}

const toastIcons = {
  success: <CheckCircle className="size-5 text-nect-lilac shrink-0" />,
  error: <XCircle className="size-5 text-nect-coral shrink-0" />,
  warning: <AlertCircle className="size-5 text-amber-400 shrink-0" />,
  info: <Info className="size-5 text-nect-lilac shrink-0" />,
}

const toastBorders = {
  success: 'border-nect-violet/30',
  error: 'border-nect-coral/30',
  warning: 'border-amber-500/30',
  info: 'border-nect-violet/30',
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const { id, title, description, type = 'info', duration = 4000 } = toast

  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(id)
    }, duration)

    return () => clearTimeout(timer)
  }, [id, duration, onDismiss])

  return (
    <div
      className={cn(
        'flex w-full max-w-sm items-start gap-3 rounded-xl border bg-nect-card/95 p-4 shadow-xl backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-top-2',
        toastBorders[type]
      )}
    >
      {toastIcons[type]}

      <div className="flex-1 text-sm">
        <h4 className="font-semibold text-nect-white">{title}</h4>
        {description && <p className="mt-0.5 text-xs text-nect-gray">{description}</p>}
      </div>

      <button
        type="button"
        onClick={() => onDismiss(id)}
        className="cursor-pointer text-nect-gray hover:text-nect-white transition-colors p-0.5"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}