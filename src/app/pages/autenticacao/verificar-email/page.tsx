'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusIcon } from '@/components/ui/StatusIcon'
import { useToast } from '@/components/ui/ToastProvider'

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const { addToast } = useToast()
  const email = searchParams.get('email') || 'seu e-mail'

  const handleResend = () => {
    addToast({
      type: 'success',
      title: 'E-mail reenviado',
      description: `Reenviamos o link de redefinição para ${email}.`,
    })
  }

  return (
    <Card className="p-8 text-center">
      <div className="flex flex-col items-center gap-6">
        <StatusIcon variant="success" />

        <div>
          <h1 className="text-2xl font-bold text-white">Verifique seu e-mail</h1>
          <p className="mt-2 text-sm text-slate-400">
            Enviamos um link de redefinição para{' '}
            <span className="font-medium text-white">{email}</span>. Ele expira em 30 minutos.
          </p>
        </div>

        <Button type="button" variant="secondary" className="w-full" onClick={handleResend}>
          Reenviar e-mail
        </Button>

        <Link
          href="/pages/autenticacao/login"
          className="text-sm font-medium text-violet-400 transition-colors hover:text-violet-300"
        >
          Voltar para o login
        </Link>

        <Link
          href="/pages/autenticacao/redefinir-senha"
          className="block w-full rounded-lg border border-dashed border-nect-border px-4 py-3 text-xs text-slate-400 transition-colors hover:border-nect-violet/50 hover:text-slate-300"
        >
          Ainda sem e-mail real conectado — clique para simular a abertura do link →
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
