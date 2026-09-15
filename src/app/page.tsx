'use client'

import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from '@/components/ui/PasswordField'
import { Checkbox } from '@/components/ui/Checkbox'
import { SegmentedControl } from '@/components/ui/SegmentedControl'

export default function Home() {
  const [accountType, setAccountType] = useState('personal')

  return (
    <section className="flex flex-col gap-5 max-w-md mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold text-white">Criar Conta no NectOne</h1>

      {/* Task 6: Alternador de Tipo de Conta */}
      <SegmentedControl
        options={[
          { label: 'Pessoa Física', value: 'personal' },
          { label: 'Pessoa Jurídica', value: 'company' },
        ]}
        value={accountType}
        onChange={setAccountType}
      />

      {/* Task 3: Campo de Texto */}
      <TextField 
        label="Nome Completo" 
        placeholder="Digite seu nome" 
      />

      <TextField 
        label="E-mail" 
        leftIcon={<Mail className="size-4" />} 
        placeholder="seu@email.com" 
      />

      {/* Task 4: Campo de Senha com Olho */}
      <PasswordField 
        label="Senha" 
        placeholder="Crie uma senha forte" 
      />

      {/* Task 5: Checkbox com Link */}
      <Checkbox
        id="terms"
        label={
          <>
            Li e aceito os{' '}
            <a href="#" className="text-violet-400 hover:text-violet-300 underline font-medium">
              Termos de Uso
            </a>
          </>
        }
      />

      {/* Task 2: Botão com Gradiente */}
      <Button variant="gradient" className="mt-2">
        Cadastrar
      </Button>
    </section>
  )
}