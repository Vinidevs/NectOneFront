'use client'

import { useState } from 'react'
import { PasswordField } from '@/components/ui/PasswordField'
import { Button } from '@/components/ui/Button'

interface PasswordStepProps {
  onSuccess: (password: string) => void
  onBack?: () => void
}

export function PasswordStep({ onSuccess, onBack }: PasswordStepProps) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (password.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.')
      return
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem. Verifique e tente novamente.')
      return
    }

    setError('')
    onSuccess(password)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
      <PasswordField
        label="Sua Senha"
        placeholder="Digite uma senha com 8+ caracteres"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value)
          if (error) setError('')
        }}
      />

      <PasswordField
        label="Confirmar Senha"
        placeholder="Repita sua senha"
        value={confirmPassword}
        onChange={(e) => {
          setConfirmPassword(e.target.value)
          if (error) setError('')
        }}
        error={error}
      />

      <div className="flex gap-3 mt-2">
        {onBack && (
          <Button type="button" variant="secondary" onClick={onBack}>
            Voltar
          </Button>
        )}
        <Button type="submit" variant="gradient" className="flex-1">
          Continuar
        </Button>
      </div>
    </form>
  )
}