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
                'peer size-4 appearance-none rounded border border-slate-700 bg-slate-900 transition-all duration-200 cursor-pointer',
                'checked:border-violet-500 checked:bg-violet-600',
                'focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:ring-offset-1 focus:ring-offset-slate-950',
                'disabled:cursor-not-allowed disabled:opacity-50',
                error ? 'border-rose-500' : '',
                className
              )}
              {...props}
            />
            <Check className="pointer-events-none absolute size-3 text-white opacity-0 transition-opacity peer-checked:opacity-100" />
          </div>

          {label && (
            <span className="text-sm text-slate-300 group-hover:text-slate-200 transition-colors">
              {label}
            </span>
          )}
        </label>

        {error && <span className="text-xs font-medium text-rose-400">{error}</span>}
      </div>
    )
  },
)

Checkbox.displayName = 'Checkbox'