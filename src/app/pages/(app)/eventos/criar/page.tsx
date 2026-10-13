'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { ArrowLeft } from 'lucide-react'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { createEvent } from '@/api/events'
import { useToast } from '@/components/ui/ToastProvider'
import { EventForm, type EventFormValues } from '@/components/eventos/EventForm'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import { routes } from '@/lib/routes'

export default function CriarEventoPage() {
  const router = useRouter()
  const { user, status } = useCurrentUser()
  const { addToast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleCreate(values: EventFormValues) {
    setIsSubmitting(true)

    try {
      const { data } = await createEvent({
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

      router.push(routes.eventos.detalhe(data.id))
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (error.response?.data?.message as string | undefined)
        : undefined

      addToast({
        type: 'error',
        title: 'Não foi possível criar o evento',
        description: message ?? 'Verifique os dados e tente novamente.',
      })
      setIsSubmitting(false)
    }
  }

  if (status === 'loading') {
    return <EventStateMessage title="Carregando..." description="Verificando a sua sessão." />
  }

  if (status === 'unauthenticated') {
    return (
      <EventStateMessage
        title="Você precisa estar logado"
        description="Faça login para criar um evento."
      >
        <Link
          href={routes.autenticacao.login}
          className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
        >
          Ir para o login
        </Link>
      </EventStateMessage>
    )
  }

  if (user?.role !== 'organizador') {
    return (
      <EventStateMessage
        title="Acesso restrito"
        description="Somente organizadores podem criar eventos."
      >
        <Link
          href={routes.eventos.lista}
          className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
        >
          Ver todos os eventos
        </Link>
      </EventStateMessage>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pb-16 pt-10 md:pt-14">
      <Link
        href={routes.meusEventos}
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors duration-200 hover:text-nect-white"
      >
        <ArrowLeft className="size-4" />
        Voltar para meus eventos
      </Link>

      <div className="mt-5 rounded-2xl border border-nect-border bg-nect-card p-5 shadow-xl shadow-black/20 md:p-8">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-nect-white md:text-3xl">
            Criar <span className="text-nect-violet">evento</span>
          </h1>
          <p className="mt-1 text-sm text-nect-gray">Preencha os dados do seu novo evento.</p>
        </div>

        <div className="mt-6">
          <EventForm
            submitLabel="Criar evento"
            isSubmitting={isSubmitting}
            onSubmit={handleCreate}
          />
        </div>
      </div>
    </div>
  )
}
