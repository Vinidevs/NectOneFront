'use client'

import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from '@/components/ui/PasswordField'
import { Checkbox } from '@/components/ui/Checkbox'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { StepProgress } from '@/components/ui/StepProgress'
import { useToast } from '@/components/ui/ToastProvider'

export default function Home() {
  const { addToast } = useToast()
  const [accountType, setAccountType] = useState('personal')
  const [step, setStep] = useState(1)

  const handleNextStep = () => {
    if (step < 3) {
      setStep((prev) => prev + 1)
      addToast({
        type: 'info',
        title: `Avançou para a Etapa ${step + 1}`,
        description: 'Continue preenchendo as informações.',
      })
    } else {
      addToast({
        type: 'success',
        title: 'Cadastro Concluído!',
        description: 'Sua conta NectOne foi criada com sucesso.',
      })
    }
  }

  return (
    <section className="flex flex-col gap-5 max-w-md mx-auto py-8 px-4">
      {/* Task 7: Progresso da Etapa */}
      <StepProgress currentStep={step} totalSteps={3} />

      <h1 className="text-2xl font-bold text-white">Criar Conta no NectOne</h1>

      {/* Task 6: Alternador Pessoa Física / Jurídica */}
      <SegmentedControl
        options={[
          { label: 'Pessoa Física', value: 'personal' },
          { label: 'Pessoa Jurídica', value: 'company' },
        ]}
        value={accountType}
        onChange={setAccountType}
      />

      {/* Task 3: Campo de Texto Básico e com Ícone */}
      <TextField label="Nome Completo" placeholder="Digite seu nome" />
      <TextField label="E-mail" leftIcon={<Mail className="size-4" />} placeholder="seu@email.com" />

      {/* Task 4: Campo de Senha com Olho */}
      <PasswordField label="Senha" placeholder="Crie uma senha forte" />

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

      {/* Task 2 e 8: Botões interativos com Toast */}
      <div className="flex gap-3 mt-2">
        {step > 1 && (
          <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
            Voltar
          </Button>
        )}
        <Button variant="gradient" className="flex-1" onClick={handleNextStep}>
          {step === 3 ? 'Finalizar Cadastro' : 'Próxima Etapa'}
        </Button>
      </div>
    </section>
  )
}