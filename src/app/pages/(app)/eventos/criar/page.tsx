'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { routes } from '@/lib/routes'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { createEvent, type EventFieldIssues } from '@/api/events'
import { useToast } from '@/components/ui/ToastProvider'
import { EventForm, issuesParaErros, type EventFormValues } from '@/components/eventos/EventForm'
import { EventFormPage } from '@/components/eventos/EventFormPage'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import { toPayload } from '@/components/eventos/eventFormValues'

export default function CriarEventoPage() {
  const router = useRouter()
  const { user, status } = useCurrentUser()
  const { addToast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState({})

  async function handleCreate(values: EventFormValues) {
    setIsSubmitting(true)
    setServerErrors({})

    try {
      const { data } = await createEvent(toPayload(values))

      addToast({
        type: 'success',
        title: values.status === 'draft' ? 'Rascunho salvo!' : 'Evento criado com sucesso!',
        description:
          values.status === 'draft'
            ? 'Ele fica visível só para você até ser publicado.'
            : 'Seu evento já aparece na listagem.',
      })

      router.push(routes.eventos.detalhe(data.id))
    } catch (error) {
      const resposta = axios.isAxiosError(error) ? error.response?.data : undefined
      const issues = resposta?.issues as EventFieldIssues | undefined

      setServerErrors(issuesParaErros(issues))
      addToast({
        type: 'error',
        title: 'Não foi possível criar o evento',
        description:
          (resposta?.message as string | undefined) ?? 'Verifique os dados e tente novamente.',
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
    <EventFormPage title="Criar evento" backHref={routes.meusEventos}>
      <EventForm
        submitLabel="Criar evento"
        isSubmitting={isSubmitting}
        serverErrors={serverErrors}
        onSubmit={handleCreate}
        onCancel={() => router.push(routes.meusEventos)}
        onInvalid={() =>
          addToast({
            type: 'error',
            title: 'Revise os campos destacados',
            description: 'Alguns campos precisam ser corrigidos antes de continuar.',
          })
        }
      />
    </EventFormPage>
  )
}
