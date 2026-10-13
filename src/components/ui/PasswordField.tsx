'use client'

import { forwardRef, useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { TextField, type TextFieldProps } from './TextField'

export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'rightIcon'> {
  showTogglePassword?: boolean
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ leftIcon = <Lock className="size-4" />, showTogglePassword = true, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false)

    const togglePasswordVisibility = () => {
      setShowPassword((prev) => !prev)
    }

    return (
      <TextField
        ref={ref}
        type={showPassword ? 'text' : 'password'}
        leftIcon={leftIcon}
        rightIcon={
          showTogglePassword ? (
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="cursor-pointer text-nect-gray hover:text-nect-white focus:outline-none focus:text-nect-lilac transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          ) : undefined
        }
        {...props}
      />
    )
  },
)

PasswordField.displayName = 'PasswordField'