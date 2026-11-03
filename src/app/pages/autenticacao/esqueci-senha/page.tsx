'use client'

import { useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { forgotPassword } from '@/api/auth'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/TextField'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/ToastProvider'
import { routes } from '@/lib/routes'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSendRecoveryEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await forgotPassword({ email })

      addToast({
        type: 'success',
        title: 'Link de redefinição enviado',
        description: `Se ${email} estiver cadastrado, você receberá as instruções em breve.`,
      })

      router.push(routes.autenticacao.verificarEmailCom(email))
    } catch (error) {
      const message =
        axios.isAxiosError<{ message?: unknown }>(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : undefined

      addToast({
        type: 'error',
        title: 'Não foi possível enviar o e-mail',
        description: message ?? 'Verifique o e-mail informado e tente novamente.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="p-8">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Recuperar senha</h1>
          <p className="mt-1 text-sm text-nect-gray">
            Informe seu e-mail cadastrado para receber as instruções de redefinição.
          </p>
        </div>

        <form onSubmit={handleSendRecoveryEmail} className="flex flex-col gap-4">
          <TextField
            label="E-mail"
            type="email"
            placeholder="Digite seu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button type="submit" variant="gradient" className="mt-2 w-full" isLoading={isSubmitting}>
            Enviar instruções
          </Button>

          <div className="mt-2 text-center">
            <Link
              href={routes.autenticacao.login}
              className="text-xs text-nect-lilac transition-colors hover:text-nect-white"
            >
              Voltar para o login
            </Link>
          </div>
        </form>
      </div>
    </Card>
  )
}
