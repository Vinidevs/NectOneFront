'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { PasswordField } from '@/components/ui/PasswordField'

interface Step2Props {
  formData: { password: string; confirmPassword: string }
  onChange: (field: string, value: string) => void
  onNext: () => void
  onBack: () => void
}

export function Step2Password({ formData, onChange, onNext, onBack }: Step2Props) {
  // O estado de erro agora vive AQUI dentro, e não mais no page.tsx!
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.password.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem. Verifique e tente novamente.')
      return
    }

    setError('')
    onNext() // Tudo certo? Avisa o maestro para ir para a Etapa 3!
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-white">Etapa 2 — Criar Senha</h1>
        <p className="text-sm text-slate-400">Defina uma senha segura para sua conta.</p>
      </div>

      <PasswordField
        id="password"
        name="password"
        label="Sua Senha"
        placeholder="No mínimo 8 caracteres"
        value={formData.password}
        onChange={(e) => {
          onChange('password', e.target.value)
          if (error) setError('')
        }}
      />

      <PasswordField
        id="confirmPassword"
        name="confirmPassword"
        label="Confirmar Senha"
        placeholder="Repita sua senha"
        value={formData.confirmPassword}
        onChange={(e) => {
          onChange('confirmPassword', e.target.value)
          if (error) setError('')
        }}
        error={error}
      />

      <div className="mt-2 flex gap-3">
        <Button type="button" variant="secondary" onClick={onBack}>
          Voltar
        </Button>
        <Button type="submit" variant="gradient" className="flex-1">
          Próxima Etapa
        </Button>
      </div>
    </form>
  )
}
