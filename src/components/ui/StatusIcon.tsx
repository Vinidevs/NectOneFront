import type { LucideIcon } from 'lucide-react'
import { Mail, CheckCircle2, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/cn'

type StatusIconVariant = 'pending' | 'success' | 'error'

const variantConfig: Record<StatusIconVariant, { icon: LucideIcon; className: string }> = {
  pending: {
    icon: Mail,
    className: 'bg-nect-violet/10 text-nect-violet border-nect-violet/30',
  },
  success: {
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
  error: {
    icon: AlertTriangle,
    className: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  },
}

interface StatusIconProps {
  variant?: StatusIconVariant
  className?: string
}

export function StatusIcon({ variant = 'pending', className }: StatusIconProps) {
  const { icon: Icon, className: variantClassName } = variantConfig[variant]

  return (
    <div
      className={cn(
        'flex size-16 items-center justify-center rounded-full border',
        variantClassName,
        className,
      )}
    >
      <Icon className="size-7" />
    </div>
  )
}