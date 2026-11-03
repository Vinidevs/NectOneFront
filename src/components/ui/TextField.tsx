'use client'

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className, id, name, ...props }, ref) => {
    const inputId = id || name

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-nect-white">
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className="pointer-events-none absolute left-3.5 flex items-center justify-center text-nect-gray">
              {leftIcon}
            </div>
          )}

          <input
            id={inputId}
            name={name}
            ref={ref}
            className={cn(
              'w-full rounded-lg border border-nect-border bg-nect-bg px-4 py-2.5 text-sm text-nect-white placeholder:text-nect-gray transition-all duration-200 outline-none',
              'focus:border-nect-violet focus:ring-1 focus:ring-nect-violet',
              'disabled:cursor-not-allowed disabled:opacity-50',
              leftIcon ? 'pl-11' : '',
              rightIcon ? 'pr-11' : '',
              error ? 'border-nect-coral focus:border-nect-coral focus:ring-nect-coral' : '',
              className
            )}
            {...props}
          />
          
          {rightIcon && (
            <div className="absolute right-3.5 flex items-center justify-center text-nect-gray">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <span className="text-xs font-medium text-nect-coral">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-nect-gray">{helperText}</span>
        ) : null}
      </div>
    )
  },
)

TextField.displayName = 'TextField'