'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/TextField'
import { Button } from '@/components/ui/Button'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    // A integração com a API de cadastro será feita posteriormente
  }

  return (
    <AuthLayout>
      <Card className="p-8">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Criar uma conta</h1>
            <p className="mt-1 text-sm text-slate-400">
              Preencha os dados abaixo para se cadastrar na NectOne.
            </p>
          </div>

          <form onSubmit={handleRegister} className="flex flex-col gap-4">
            <TextField
              label="Nome Completo"
              type="text"
              placeholder="Digite seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <TextField
              label="E-mail"
              type="email"
              placeholder="Seu melhor e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <TextField
              label="Senha"
              type="password"
              placeholder="Crie uma senha forte"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <TextField
              label="Confirmar Senha"
              type="password"
              placeholder="Repita a senha"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <Button type="submit" variant="gradient" className="mt-2 w-full">
              Cadastrar
            </Button>
          </form>

          <div className="text-center text-sm text-slate-400 mt-2">
            Já tem uma conta?{' '}
            <Link 
              href="/pages/autenticacao/login" 
              className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
            >
              Faça login
            </Link>
          </div>
        </div>
      </Card>
    </AuthLayout>
  )
}