'use client'

import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from '@/components/ui/PasswordField'
import { Checkbox } from '../components/ui/Checkbox'

export default function Home() {
  return (
    <section className="flex flex-col gap-6 max-w-md mx-auto py-8">
      <h1 className="text-2xl font-bold text-white">Teste de Componentes NectOne</h1>

      <TextField label="E-mail" leftIcon={<Mail className="size-4" />} placeholder="seu@email.com" />
      <PasswordField label="Sua Senha" placeholder="Digite sua senha" />

      {/* Task 5: Checkbox com link de Termos de Uso */}
      <Checkbox
        id="terms"
        label={
          <>
            Li e aceito os{' '}
            <a href="#" className="text-violet-400 hover:text-violet-300 underline font-medium">
              Termos de Uso
            </a>{' '}
            e a Política de Privacidade.
          </>
        }
      />

      <Button variant="gradient" className="mt-2">
        Criar Conta
      </Button>
    </section>
  )
}