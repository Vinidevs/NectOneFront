'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-nect-border bg-nect-card p-8 shadow-xl shadow-black/20',
        className,
      )}
    >
      {children}
    </div>
  )
}