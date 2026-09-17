'use client'

import { useState } from 'react'
import axios from 'axios'
import { registerUser } from '@/api/auth'
import { StepProgress } from '@/components/ui/StepProgress'
import { useToast } from '@/components/ui/ToastProvider'

import { Step1PersonalData } from '@/components/auth/Step1PersonalData'
import { Step2Password } from '@/components/auth/Step2Password'
import { Step3Terms } from '@/components/auth/Step3Terms'

import { AuthLayout } from '@/components/layout/AuthLayout'
import { Card } from '@/components/ui/Card'

export default function Home() {
  const { addToast } = useToast()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'participante',
    acceptedTerms: false,
  })

  const handleFinishRegistration = async () => {
    setIsSubmitting(true)

    try {
      await registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      })

      addToast({
        type: 'success',
        title: 'Cadastro Concluído',
        description: 'Sua conta NectOne foi criada com sucesso.',
      })
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (error.response?.data?.message as string | undefined)
        : undefined

      addToast({
        type: 'error',
        title: 'Não foi possível concluir o cadastro',
        description: message ?? 'Tente novamente em instantes.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <Card>
        <div className="flex flex-col gap-6">
          <StepProgress currentStep={step} totalSteps={3} />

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
              formData={{ role: formData.role, acceptedTerms: formData.acceptedTerms }}
              onChange={(field, value) => setFormData({ ...formData, [field]: value })}
              onSubmit={handleFinishRegistration}
              onBack={() => setStep(2)}
              isSubmitting={isSubmitting}
            />
          )}
        </div>
      </Card>
    </AuthLayout>
  )
}