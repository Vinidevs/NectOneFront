'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from '@/components/ui/PasswordField'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/ToastProvider'

export default function LoginPage() {
  const { addToast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()

    // O back-end de login ainda não existe (só /auth/register está pronto).
    addToast({
      type: 'info',
      title: 'Login ainda não conectado',
      description: 'A autenticação de verdade entra quando o back de login estiver pronto.',
    })
  }

  return (
    <Card className="p-8">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Bem-vindo de volta</h1>
          <p className="mt-1 text-sm text-slate-400">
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
                href="/pages/autenticacao/esqueci-senha"
                className="text-xs text-violet-400 transition-colors hover:text-violet-300"
              >
                Esqueceu a senha?
              </Link>
            </div>
          </div>

          <Button type="submit" variant="gradient" className="mt-2 w-full">
            Entrar
          </Button>
        </form>

        <div className="text-center text-sm text-slate-400">
          Não tem conta?{' '}
          <Link
            href="/pages/autenticacao/cadastro"
            className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
          >
            Criar conta
          </Link>
        </div>
      </div>
    </Card>
  )
}
