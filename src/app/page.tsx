'use client'

import { Mail, Lock } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/TextField'

export default function Home() {
  return (
    <section className="flex flex-col gap-6 max-w-md mx-auto py-8">
      <h1 className="text-2xl font-bold text-white">Teste de Componentes</h1>
      
      {/* Teste 1: TextField básico com Label */}
      <TextField 
        label="Nome Completo" 
        placeholder="Digite seu nome" 
      />

      {/* Teste 2: TextField com Ícone + Foco (clique para ver a borda roxa) */}
      <TextField 
        label="E-mail" 
        leftIcon={<Mail className="size-4" />} 
        placeholder="seu@email.com" 
        helperText="Usaremos para enviar notificações"
      />

      {/* Teste 3: TextField com Erro */}
      <TextField 
        label="Senha" 
        type="password"
        leftIcon={<Lock className="size-4" />} 
        error="A senha deve ter no mínimo 8 caracteres"
      />

      <Button variant="gradient" className="mt-2">Salvar</Button>
    </section>
  )
}