'use client'

import Link from 'next/link'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Card } from '@/components/ui/Card'

export default function VerifyEmailPage() {
  return (
    <AuthLayout>
      <Card className="p-8 text-center">
        <div className="flex flex-col gap-6 items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">Verifique seu e-mail</h1>
            <p className="mt-4 text-sm text-slate-400">
              Enviamos um link de recuperação de senha para o seu e-mail. 
              Por favor, verifique sua caixa de entrada e a pasta de spam.
            </p>
          </div>

          <div className="mt-4 w-full">
            <Link 
              href="/pages/autenticacao/login"
              className="inline-flex w-full items-center justify-center rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
            >
              Voltar para o login
            </Link>
          </div>
          
          <div className="mt-2 text-sm text-slate-400">
            Não recebeu o e-mail?{' '}
            <button className="text-violet-400 hover:text-violet-300 transition-colors">
              Clique para reenviar
            </button>
          </div>
        </div>
      </Card>
    </AuthLayout>
  )
}