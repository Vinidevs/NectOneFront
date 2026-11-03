'use client'

import { Suspense, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { forgotPassword } from '@/api/auth'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusIcon } from '@/components/ui/StatusIcon'
import { useToast } from '@/components/ui/ToastProvider'
import { routes } from '@/lib/routes'

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const { addToast } = useToast()
  const email = searchParams.get('email') || 'seu e-mail'
  const [isResending, setIsResending] = useState(false)

  const handleResend = async () => {
    setIsResending(true)

    try {
      await forgotPassword({ email })

      addToast({
        type: 'success',
        title: 'E-mail reenviado',
        description: `Reenviamos o link de redefinição para ${email}.`,
      })
    } catch (error) {
      const message =
        axios.isAxiosError<{ message?: unknown }>(error) &&
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : undefined

      addToast({
        type: 'error',
        title: 'Não foi possível reenviar',
        description: message ?? 'Tente novamente em instantes.',
      })
    } finally {
      setIsResending(false)
    }
  }

  return (
    <Card className="p-8 text-center">
      <div className="flex flex-col items-center gap-6">
        <StatusIcon variant="success" />

        <div>
          <h1 className="text-2xl font-bold text-white">Verifique seu e-mail</h1>
          <p className="mt-2 text-sm text-nect-gray">
            Enviamos um link de redefinição para{' '}
            <span className="font-medium text-white">{email}</span>. Ele expira em 30 minutos.
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={handleResend}
          isLoading={isResending}
        >
          Reenviar e-mail
        </Button>

        <Link
          href={routes.autenticacao.login}
          className="text-sm font-medium text-nect-lilac transition-colors hover:text-nect-white"
        >
          Voltar para o login
        </Link>
      </div>
    </Card>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  )
}
