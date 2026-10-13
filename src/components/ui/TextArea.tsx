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
          <label htmlFor={textareaId} className="text-sm font-medium text-slate-300">
            {label}
          </label>
        )}

        <textarea
          id={textareaId}
          name={name}
          ref={ref}
          rows={4}
          className={cn(
            'w-full rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-all duration-200 outline-none resize-none',
            'focus:border-violet-500 focus:ring-1 focus:ring-violet-500',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500' : '',
            className,
          )}
          {...props}
        />

        {error ? (
          <span className="text-xs font-medium text-rose-400">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-slate-400">{helperText}</span>
        ) : null}
      </div>
    )
  },
)

TextArea.displayName = 'TextArea'
