'use client'

import { useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { createEvent } from '@/api/events'
import { Card } from '@/components/ui/Card'
import { useToast } from '@/components/ui/ToastProvider'
import { EventForm, type EventFormValues } from '@/components/eventos/EventForm'

export default function CriarEventoPage() {
  const { user, status } = useCurrentUser()
  const { addToast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-400">Carregando...</p>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-center">
        <h1 className="text-2xl font-bold text-white">Você precisa estar logado</h1>
        <p className="text-slate-400">Faça login para criar um evento.</p>
        <Link href="/pages/autenticacao/login" className="text-violet-400 hover:text-violet-300">
          Ir para o login
        </Link>
      </div>
    )
  }

  if (user?.role !== 'organizador') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-2xl font-bold text-white">Acesso restrito</h1>
        <p className="text-slate-400">Somente organizadores podem criar eventos.</p>
      </div>
    )
  }

  async function handleCreate(values: EventFormValues) {
    setIsSubmitting(true)

    try {
      await createEvent({
        titulo: values.titulo,
        descricao: values.descricao,
        categoria: values.categoria,
        local: values.local,
        dataHora: new Date(values.dataHora).toISOString(),
        capacidade: values.capacidade ? Number(values.capacidade) : undefined,
        imagemCapa: values.imagemCapa || undefined,
      })

      addToast({
        type: 'success',
        title: 'Evento criado!',
        description: 'Seu evento foi publicado com sucesso.',
      })
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (error.response?.data?.message as string | undefined)
        : undefined

      addToast({
        type: 'error',
        title: 'Não foi possível criar o evento',
        description: message ?? 'Verifique os dados e tente novamente.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Card className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Criar evento</h1>
          <p className="mt-1 text-sm text-slate-400">Preencha os dados do seu novo evento.</p>
        </div>

        <EventForm submitLabel="Criar evento" isSubmitting={isSubmitting} onSubmit={handleCreate} />
      </Card>
    </div>
  )
}