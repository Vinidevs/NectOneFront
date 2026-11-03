'use client'

import { Suspense, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { resetPassword } from '@/api/auth'
import { Card } from '@/components/ui/Card'
import { PasswordField } from '@/components/ui/PasswordField'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/ToastProvider'
import { routes } from '@/lib/routes'

function ResetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { addToast } = useToast()
  const token = searchParams.get('token') ?? ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!token) {
      setError('Link inválido ou expirado. Solicite uma nova redefinição de senha.')
      return
    }

    if (password.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.')
      return
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem. Verifique e tente novamente.')
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      await resetPassword({ token, password })

      addToast({
        type: 'success',
        title: 'Senha redefinida',
        description: 'Sua senha foi atualizada com sucesso.',
      })
      router.push(routes.autenticacao.login)
    } catch (err) {
      const message =
        axios.isAxiosError<{ message?: unknown }>(err) &&
        typeof err.response?.data?.message === 'string'
          ? err.response.data.message
          : undefined

      addToast({
        type: 'error',
        title: 'Não foi possível redefinir a senha',
        description: message ?? 'O link pode ter expirado. Solicite uma nova redefinição.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="p-8">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Criar nova senha</h1>
          <p className="mt-1 text-sm text-nect-gray">
            Sua nova senha deve ser diferente das senhas usadas anteriormente.
          </p>
        </div>

        {!token && (
          <p className="rounded-lg border border-dashed border-nect-border px-4 py-3 text-xs text-nect-gray">
            Este link não contém um token válido. Volte para{' '}
            <Link href={routes.autenticacao.esqueciSenha} className="text-nect-lilac hover:text-nect-white">
              recuperar senha
            </Link>{' '}
            e solicite um novo.
          </p>
        )}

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

          <Button type="submit" variant="gradient" className="mt-2 w-full" isLoading={isSubmitting}>
            Salvar nova senha
          </Button>
        </form>
      </div>
    </Card>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  )
}
