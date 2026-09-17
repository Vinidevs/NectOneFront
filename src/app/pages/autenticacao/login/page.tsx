'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from '@/components/ui/PasswordField'
import { Button } from '@/components/ui/Button'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    // A integração com a API de login será feita posteriormente
  }

  return (
    <AuthLayout>
      <Card className="p-8">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Acesse sua conta</h1>
            <p className="mt-1 text-sm text-slate-400">
              Insira seus dados para entrar na plataforma.
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <TextField
              label="E-mail"
              type="email"
              placeholder="Digite seu e-mail"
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
                  Esqueci minha senha
                </Link>
              </div>
            </div>

            <Button type="submit" variant="gradient" className="mt-2 w-full">
              Entrar
            </Button>
          </form>
        </div>
      </Card>
    </AuthLayout>
  )
}