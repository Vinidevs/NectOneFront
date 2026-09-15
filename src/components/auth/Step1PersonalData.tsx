'use client'

import { User, Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { useToast } from '@/components/ui/ToastProvider'

interface Step1Props {
  formData: { name: string; email: string }
  onChange: (field: string, value: string) => void
  onNext: () => void
}

export function Step1PersonalData({ formData, onChange, onNext }: Step1Props) {
  const { addToast } = useToast()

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
    onNext() // Chama a função que avança de etapa
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-white">Etapa 1 — Dados Pessoais</h1>
        <p className="text-sm text-slate-400">Informe seu nome e e-mail de acesso.</p>
      </div>

      <TextField
        label="Nome Completo"
        leftIcon={<User className="size-4" />}
        placeholder="Digite seu nome"
        value={formData.name}
        onChange={(e) => onChange('name', e.target.value)}
        required
      />

      <TextField
        label="E-mail"
        type="email"
        leftIcon={<Mail className="size-4" />}
        placeholder="seu@email.com"
        value={formData.email}
        onChange={(e) => onChange('email', e.target.value)}
        required
      />

      <Button type="submit" variant="gradient" className="mt-2">
        Próxima Etapa
      </Button>
    </form>
  )
}