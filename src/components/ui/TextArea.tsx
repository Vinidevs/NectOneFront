'use client'

import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, helperText, className, id, name, ...props }, ref) => {
    const textareaId = id || name

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label htmlFor={textareaId} className="text-sm font-medium text-nect-white">
            {label}
          </label>
        )}

        <textarea
          id={textareaId}
          name={name}
          ref={ref}
          rows={4}
          className={cn(
            'w-full rounded-lg border border-nect-border bg-nect-bg px-4 py-2.5 text-sm text-nect-white placeholder:text-nect-gray transition-all duration-200 outline-none resize-none',
            'focus:border-nect-violet focus:ring-1 focus:ring-nect-violet',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error ? 'border-nect-coral focus:border-nect-coral focus:ring-nect-coral' : '',
            className,
          )}
          {...props}
        />

        {error ? (
          <span className="text-xs font-medium text-nect-coral">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-nect-gray">{helperText}</span>
        ) : null}
      </div>
    )
  },
)

TextArea.displayName = 'TextArea'
