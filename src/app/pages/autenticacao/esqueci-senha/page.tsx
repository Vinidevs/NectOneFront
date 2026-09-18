'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/TextField'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/ToastProvider'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [email, setEmail] = useState('')

  const handleSendRecoveryEmail = (e: React.FormEvent) => {
    e.preventDefault()

    // A integração de envio real será feita quando /auth/forgot-password existir.
    addToast({
      type: 'success',
      title: 'Link de redefinição enviado',
      description: `Enviamos as instruções para ${email}.`,
    })

    router.push(`/pages/autenticacao/verificar-email?email=${encodeURIComponent(email)}`)
  }

  return (
    <Card className="p-8">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Recuperar senha</h1>
          <p className="mt-1 text-sm text-slate-400">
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

          <Button type="submit" variant="gradient" className="mt-2 w-full">
            Enviar instruções
          </Button>

          <div className="mt-2 text-center">
            <Link
              href="/pages/autenticacao/login"
              className="text-xs text-violet-400 transition-colors hover:text-violet-300"
            >
              Voltar para o login
            </Link>
          </div>
        </form>
      </div>
    </Card>
  )
}
