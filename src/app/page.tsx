'use client'

import { useState } from 'react'
import { StepProgress } from '@/components/ui/StepProgress'
import { useToast } from '@/components/ui/ToastProvider'

// Nossos componentes extraídos
import { Step1PersonalData } from '@/components/auth/Step1PersonalData'
import { Step2Password } from '@/components/auth/Step2Password'
import { Step3Terms } from '@/components/auth/Step3Terms'

export default function Home() {
  const { addToast } = useToast()
  const [step, setStep] = useState(1)

  // O "Cérebro" global que guarda os dados das 3 etapas
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    accountType: 'participant',
    acceptedTerms: false,
  })

  const handleFinishRegistration = () => {
    // Aqui você enviaria os dados (formData) para o backend no futuro
    addToast({
      type: 'success',
      title: 'Cadastro Concluído!',
      description: 'Sua conta NectOne foi criada com sucesso.',
    })
  }

  return (
    <section className="flex flex-col gap-6 max-w-md mx-auto py-8 px-4">
      {/* Progresso visual */}
      <StepProgress currentStep={step} totalSteps={3} />

      {/* --- RENDERIZAÇÃO DAS ETAPAS --- */}
      {step === 1 && (
        <Step1PersonalData 
          formData={{ name: formData.name, email: formData.email }}
          onChange={(field, value) => setFormData({ ...formData, [field]: value })}
          onNext={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <Step2Password 
          formData={{ password: formData.password, confirmPassword: formData.confirmPassword }}
          onChange={(field, value) => setFormData({ ...formData, [field]: value })}
          onNext={() => setStep(3)}
          onBack={() => setStep(1)}
        />
      )}

      {step === 3 && (
        <Step3Terms 
          formData={{ accountType: formData.accountType, acceptedTerms: formData.acceptedTerms }}
          onChange={(field, value) => setFormData({ ...formData, [field]: value })}
          onSubmit={handleFinishRegistration}
          onBack={() => setStep(2)}
        />
      )}
    </section>
  )
}