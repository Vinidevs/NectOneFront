'use client'

import { useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { registerUser } from '@/api/auth'
import { StepProgress } from '@/components/ui/StepProgress'
import { useToast } from '@/components/ui/ToastProvider'

import { Step1PersonalData } from '@/components/auth/Step1PersonalData'
import { Step2Password } from '@/components/auth/Step2Password'
import { Step3Terms } from '@/components/auth/Step3Terms'

import { Card } from '@/components/ui/Card'
import { routes } from '@/lib/routes'

export default function RegisterPage() {
  const router = useRouter()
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
        title: 'Cadastro concluído',
        description: 'Sua conta NectOne foi criada com sucesso.',
      })

      router.push(routes.autenticacao.login)
    } catch (error) {
      const message =
        axios.isAxiosError<{ message?: unknown }>(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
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
    <Card>
      <div className="flex flex-col gap-6">
        <Link
          href={routes.autenticacao.login}
          className="inline-flex items-center gap-1 text-sm text-nect-lilac transition-colors hover:text-nect-white"
        >
          <ChevronLeft className="size-4" />
          Voltar para o login
        </Link>

        <StepProgress currentStep={step} totalSteps={3} />

        {/* key={step} garante que a transição rode de novo a cada troca de etapa */}
        <div
          key={step}
          className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-4 duration-300"
        >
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
      </div>
    </Card>
  )
}
