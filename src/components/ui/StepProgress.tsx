'use client'

import { cn } from '@/lib/cn'

export interface StepProgressProps {
  currentStep: number
  totalSteps: number
  showLabel?: boolean
  className?: string
}

export function StepProgress({
  currentStep,
  totalSteps,
  showLabel = true,
  className,
}: StepProgressProps) {
  const percentage = Math.min(Math.max((currentStep / totalSteps) * 100, 0), 100)

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      {showLabel && (
        <div className="flex justify-between text-xs font-medium text-nect-gray">
          <span>
            Etapa <strong className="text-nect-lilac">{currentStep}</strong> de {totalSteps}
          </span>
          <span>{Math.round(percentage)}%</span>
        </div>
      )}

      <div className="h-2 w-full overflow-hidden rounded-full bg-nect-border">
        <div
          className="h-full rounded-full bg-nect-violet transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}