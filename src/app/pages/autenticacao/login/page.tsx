'use client'

import { useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { loginUser } from '@/api/auth'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from '@/components/ui/PasswordField'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/ToastProvider'
import { useAuth } from '@/contexts/AuthContext'
import { destinoInterno, routes } from '@/lib/routes'

export default function LoginPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const { data } = await loginUser({ email, password })

      // Atualiza o AuthContext (que já grava token/user no localStorage).
      login(data.token, data.user)

      addToast({
        type: 'success',
        title: 'Login realizado',
        description: `Bem-vindo(a) de volta, ${data.user.name}.`,
      })

      // Volta para onde a pessoa tentou entrar; sem isso, organizador cai no painel.
      const destino = destinoInterno(new URLSearchParams(window.location.search).get('next'))
      router.push(destino ?? (data.user.role === 'organizador' ? routes.dashboard : routes.eventos.lista))
    } catch (error) {
      const message =
        axios.isAxiosError<{ message?: unknown }>(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : undefined

      addToast({
        type: 'error',
        title: 'Não foi possível entrar',
        description: message ?? 'Verifique seus dados e tente novamente.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="p-8">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Bem-vindo de volta</h1>
          <p className="mt-1 text-sm text-nect-gray">
            Entre para continuar descobrindo eventos e comunidades perto de você.
          </p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <TextField
            label="E-mail"
            type="email"
            placeholder="voce@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1">
            <PasswordField
              label="Senha"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="mt-1 flex justify-end">
              <Link
                href={routes.autenticacao.esqueciSenha}
                className="text-xs text-nect-lilac transition-colors hover:text-nect-white"
              >
                Esqueceu a senha?
              </Link>
            </div>
          </div>

          <Button type="submit" variant="gradient" className="mt-2 w-full" isLoading={isSubmitting}>
            Entrar
          </Button>
        </form>

        <div className="text-center text-sm text-nect-gray">
          Não tem conta?{' '}
          <Link
            href={routes.autenticacao.cadastro}
            className="font-medium text-nect-lilac transition-colors hover:text-nect-white"
          >
            Criar conta
          </Link>
        </div>
      </div>
    </Card>
  )
}