'use client'

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'label'> {
  label?: ReactNode
  error?: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className, id, name, ...props }, ref) => {
    const inputId = id || name

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="inline-flex items-start gap-2.5 cursor-pointer select-none group">
          <div className="relative flex items-center justify-center mt-0.5">
            <input
              id={inputId}
              name={name}
              type="checkbox"
              ref={ref}
              className={cn(
                'peer size-4 appearance-none rounded border border-nect-border bg-nect-bg transition-all duration-200 cursor-pointer',
                'checked:border-nect-violet checked:bg-nect-violet',
                'focus:outline-none focus:ring-2 focus:ring-nect-violet/50 focus:ring-offset-1 focus:ring-offset-nect-bg',
                'disabled:cursor-not-allowed disabled:opacity-50',
                error ? 'border-nect-coral' : '',
                className
              )}
              {...props}
            />
            <Check className="pointer-events-none absolute size-3 text-white opacity-0 transition-opacity peer-checked:opacity-100" />
          </div>

          {label && (
            <span className="text-sm text-nect-white group-hover:text-nect-white transition-colors">
              {label}
            </span>
          )}
        </label>

        {error && <span className="text-xs font-medium text-nect-coral">{error}</span>}
      </div>
    )
  },
)

Checkbox.displayName = 'Checkbox'