'use client'

import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from '@/components/ui/PasswordField'
import { Checkbox } from '@/components/ui/Checkbox'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { StepProgress } from '@/components/ui/StepProgress'

export default function Home() {
  const [accountType, setAccountType] = useState('personal')
  const [step, setStep] = useState(1)

  return (
    <section className="flex flex-col gap-5 max-w-md mx-auto py-8 px-4">
      {/* Task 7: Progresso da Etapa */}
      <StepProgress currentStep={step} totalSteps={3} />

      <h1 className="text-2xl font-bold text-white">Criar Conta no NectOne</h1>

      <SegmentedControl
        options={[
          { label: 'Pessoa Física', value: 'personal' },
          { label: 'Pessoa Jurídica', value: 'company' },
        ]}
        value={accountType}
        onChange={setAccountType}
      />

      <TextField label="Nome Completo" placeholder="Digite seu nome" />
      <TextField label="E-mail" leftIcon={<Mail className="size-4" />} placeholder="seu@email.com" />
      <PasswordField label="Senha" placeholder="Crie uma senha forte" />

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

      <div className="flex gap-3 mt-2">
        {step > 1 && (
          <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
            Voltar
          </Button>
        )}
        <Button
          variant="gradient"
          className="flex-1"
          onClick={() => setStep((s) => (s < 3 ? s + 1 : 1))}
        >
          {step === 3 ? 'Finalizar' : 'Próxima Etapa'}
        </Button>
      </div>
    </section>
  )
}