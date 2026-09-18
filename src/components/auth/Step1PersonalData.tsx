'use client'

import { useState } from 'react'
import { User, Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { useToast } from '@/components/ui/ToastProvider'

interface Step1Props {
  formData: { name: string; email: string }
  onChange: (field: string, value: string) => void
  onNext: () => void
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Step1PersonalData({ formData, onChange, onNext }: Step1Props) {
  const { addToast } = useToast()
  const [emailError, setEmailError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.email) {
      addToast({
        type: 'warning',
        title: 'Campos pendentes',
        description: 'Por favor, preencha o seu nome e e-mail para continuar.',
      })
      return
    }

    if (!EMAIL_REGEX.test(formData.email)) {
      setEmailError('Informe um e-mail válido.')
      return
    }

    setEmailError('')
    onNext() // Chama a função que avança de etapa
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-white">Etapa 1 — Dados Pessoais</h1>
        <p className="text-sm text-slate-400">Informe seu nome e e-mail de acesso.</p>
      </div>

      <TextField
        id="name"
        name="name"
        label="Nome Completo"
        leftIcon={<User className="size-4" />}
        placeholder="Digite seu nome"
        value={formData.name}
        onChange={(e) => onChange('name', e.target.value)}
        required
      />

      <TextField
        id="email"
        name="email"
        label="E-mail"
        type="email"
        leftIcon={<Mail className="size-4" />}
        placeholder="seu@email.com"
        value={formData.email}
        onChange={(e) => {
          onChange('email', e.target.value)
          if (emailError) setEmailError('')
        }}
        error={emailError}
        required
      />

      <Button type="submit" variant="gradient" className="mt-2">
        Próxima Etapa
      </Button>
    </form>
  )
}
