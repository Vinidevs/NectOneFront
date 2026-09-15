'use client'

import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from '@/components/ui/PasswordField'

export default function Home() {
  return (
    <section className="flex flex-col gap-6 max-w-md mx-auto py-8">
      <h1 className="text-2xl font-bold text-white">Teste de Componentes NectOne</h1>
      
      {/* TextField básico */}
      <TextField 
        label="Nome Completo" 
        placeholder="Digite seu nome" 
      />

      {/* TextField com Ícone */}
      <TextField 
        label="E-mail" 
        leftIcon={<Mail className="size-4" />} 
        placeholder="seu@email.com" 
        helperText="Usaremos para enviar notificações"
      />

      {/* Task 4: PasswordField com botão de alternar visibilidade */}
      <PasswordField 
        label="Sua Senha" 
        placeholder="Digite sua senha" 
        helperText="Clique no olho para exibir ou ocultar"
      />

      <Button variant="gradient" className="mt-2">Salvar</Button>
    </section>
  )
}