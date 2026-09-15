'use client'

import { useState } from 'react'
import { Mail, User } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from '@/components/ui/PasswordField'
import { Checkbox } from '@/components/ui/Checkbox'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { StepProgress } from '@/components/ui/StepProgress'
import { useToast } from '@/components/ui/ToastProvider'

export default function Home() {
  const { addToast } = useToast()
  const [step, setStep] = useState(1)

  // Estados do formulário
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    accountType: 'personal',
    acceptedTerms: false,
  })

  // Estados de erro
  const [passwordError, setPasswordError] = useState('')
  const [termsError, setTermsError] = useState('')

  // Avançar para a Etapa 2 (Dados Pessoais -> Senha)
  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email) {
      addToast({
        type: 'warning',
        title: 'Campos pendentes',
        description: 'Por favor, preencha o seu nome e e-mail para continuar.',
      })
      return
    }
    setStep(2)
  }

  // Avançar para a Etapa 3 (Senha -> Papel e Termos com Validação)
  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.password.length < 8) {
      setPasswordError('A senha deve ter no mínimo 8 caracteres.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setPasswordError('As senhas não coincidem. Verifique e tente novamente.')
      return
    }

    setPasswordError('')
    setStep(3)
  }

  // Finalizar Cadastro (Etapa 3)
  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.acceptedTerms) {
      setTermsError('Você precisa aceitar os Termos de Uso para continuar.')
      return
    }

    setTermsError('')
    addToast({
      type: 'success',
      title: 'Cadastro Concluído!',
      description: 'Sua conta NectOne foi criada com sucesso.',
    })
  }

  return (
    <section className="flex flex-col gap-6 max-w-md mx-auto py-8 px-4">
      {/* Progresso visual (Etapa X de 3) */}
      <StepProgress currentStep={step} totalSteps={3} />

      {/* --- ETAPA 1: DADOS PESSOAIS --- */}
      {step === 1 && (
        <form onSubmit={handleStep1Next} className="flex flex-col gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Etapa 1 — Dados Pessoais</h1>
            <p className="text-sm text-slate-400">Informe seu nome e e-mail de acesso.</p>
          </div>

          <TextField
            label="Nome Completo"
            leftIcon={<User className="size-4" />}
            placeholder="Digite seu nome"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <TextField
            label="E-mail"
            type="email"
            leftIcon={<Mail className="size-4" />}
            placeholder="seu@email.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />

          <Button type="submit" variant="gradient" className="mt-2">
            Próxima Etapa
          </Button>
        </form>
      )}

      {/* --- ETAPA 2: VALIDAÇÃO DE SENHA --- */}
      {step === 2 && (
        <form onSubmit={handleStep2Next} className="flex flex-col gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Etapa 2 — Criar Senha</h1>
            <p className="text-sm text-slate-400">Defina uma senha segura para sua conta.</p>
          </div>

          <PasswordField
            label="Sua Senha"
            placeholder="No mínimo 8 caracteres"
            value={formData.password}
            onChange={(e) => {
              setFormData({ ...formData, password: e.target.value })
              if (passwordError) setPasswordError('')
            }}
          />

          <PasswordField
            label="Confirmar Senha"
            placeholder="Repita sua senha"
            value={formData.confirmPassword}
            onChange={(e) => {
              setFormData({ ...formData, confirmPassword: e.target.value })
              if (passwordError) setPasswordError('')
            }}
            error={passwordError}
          />

          <div className="flex gap-3 mt-2">
            <Button type="button" variant="secondary" onClick={() => setStep(1)}>
              Voltar
            </Button>
            <Button type="submit" variant="gradient" className="flex-1">
              Próxima Etapa
            </Button>
          </div>
        </form>
      )}

      {/* --- ETAPA 3: PAPEL E TERMOS --- */}
      {step === 3 && (
        <form onSubmit={handleFinalSubmit} className="flex flex-col gap-5">
          <div>
            <h1 className="text-2xl font-bold text-white">Etapa 3 — Tipo de Conta</h1>
            <p className="text-sm text-slate-400">Selecione o perfil e aceite os termos.</p>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">Tipo de Conta</label>
            <SegmentedControl
              options={[
                { label: 'Pessoa Física', value: 'personal' },
                { label: 'Pessoa Jurídica', value: 'company' },
              ]}
              value={formData.accountType}
              onChange={(value) => setFormData({ ...formData, accountType: value })}
            />
          </div>

          <Checkbox
            id="terms"
            checked={formData.acceptedTerms}
            onChange={(e) => {
              setFormData({ ...formData, acceptedTerms: e.target.checked })
              if (termsError) setTermsError('')
            }}
            error={termsError}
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

          <div className="flex gap-3 mt-2">
            <Button type="button" variant="secondary" onClick={() => setStep(2)}>
              Voltar
            </Button>
            <Button type="submit" variant="gradient" className="flex-1">
              Finalizar Cadastro
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}