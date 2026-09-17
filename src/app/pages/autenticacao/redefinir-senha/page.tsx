'use client'

import { useState } from 'react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/TextField'
import { Button } from '@/components/ui/Button'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault()
    // A integração para salvar a nova senha será feita posteriormente
  }

  return (
    <AuthLayout>
      <Card className="p-8">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Criar nova senha</h1>
            <p className="mt-1 text-sm text-slate-400">
              Sua nova senha deve ser diferente das senhas usadas anteriormente.
            </p>
          </div>

          <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
            <TextField
              label="Nova Senha"
              type="password"
              placeholder="Digite a nova senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <TextField
              label="Confirmar Senha"
              type="password"
              placeholder="Repita a nova senha"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <Button type="submit" variant="gradient" className="mt-2 w-full">
              Salvar nova senha
            </Button>
          </form>
        </div>
      </Card>
    </AuthLayout>
  )
}