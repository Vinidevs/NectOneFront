'use client'

import { useState } from 'react'
import { cn } from '@/lib/cn'

export interface SegmentedControlOption {
  label: string
  value: string
}

export interface SegmentedControlProps {
  /** Duas ou mais opções; o indicador ocupa a fração de cada uma. */
  options: [SegmentedControlOption, SegmentedControlOption, ...SegmentedControlOption[]]
  defaultValue?: string
  value?: string
  onChange?: (value: string) => void
  className?: string
}

export function SegmentedControl({
  options,
  defaultValue,
  value: controlledValue,
  onChange,
  className,
}: SegmentedControlProps) {
  const [internalValue, setInternalValue] = useState(defaultValue || options[0].value)

  const isControlled = controlledValue !== undefined
  const currentValue = isControlled ? controlledValue : internalValue

  const handleSelect = (selectedValue: string) => {
    if (!isControlled) {
      setInternalValue(selectedValue)
    }
    onChange?.(selectedValue)
  }

  const selectedIndex = options.findIndex((option) => option.value === currentValue)

  return (
    <div
      className={cn(
        'relative flex w-full rounded-full border border-nect-border bg-nect-bg/80 p-1 backdrop-blur-sm select-none',
        className
      )}
    >
      {/* Indicador de Seleção Visual (Pill com transição) */}
      <div
        className="absolute bottom-1 top-1 rounded-full bg-nect-violet shadow-md transition-all duration-200 ease-out"
        style={{
          width: `calc((100% - 8px) / ${options.length})`,
          left: `calc(4px + (100% - 8px) * ${Math.max(selectedIndex, 0)} / ${options.length})`,
        }}
      />

      {/* Opções Clicáveis */}
      {options.map((option) => {
        const isSelected = option.value === currentValue

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => handleSelect(option.value)}
            className={cn(
              'relative z-10 flex-1 cursor-pointer rounded-full py-1.5 text-center text-sm font-medium transition-colors duration-150 focus:outline-none',
              isSelected ? 'text-white font-semibold' : 'text-nect-gray hover:text-nect-white'
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}