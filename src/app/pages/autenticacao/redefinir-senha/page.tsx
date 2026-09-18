'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { PasswordField } from '@/components/ui/PasswordField'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/ToastProvider'

export default function ResetPasswordPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const handleResetPassword = (e: React.FormEvent) => {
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
    // A integração para salvar a nova senha será feita quando /auth/reset-password existir.
    addToast({
      type: 'success',
      title: 'Senha redefinida',
      description: 'Sua senha foi atualizada com sucesso.',
    })
    router.push('/pages/autenticacao/login')
  }

  return (
    <Card className="p-8">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Criar nova senha</h1>
          <p className="mt-1 text-sm text-slate-400">
            Sua nova senha deve ser diferente das senhas usadas anteriormente.
          </p>
        </div>

        <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
          <PasswordField
            label="Nova Senha"
            placeholder="No mínimo 8 caracteres"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (error) setError('')
            }}
            required
          />

          <PasswordField
            label="Confirmar Senha"
            placeholder="Repita a nova senha"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              if (error) setError('')
            }}
            error={error}
            required
          />

          <Button type="submit" variant="gradient" className="mt-2 w-full">
            Salvar nova senha
          </Button>
        </form>
      </div>
    </Card>
  )
}
