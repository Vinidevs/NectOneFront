'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { routes } from '@/lib/routes'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { getEventById, updateEvent, type EventData, type EventFieldIssues } from '@/api/events'
import { useToast } from '@/components/ui/ToastProvider'
import { EventForm, issuesParaErros, type EventFormValues } from '@/components/eventos/EventForm'
import { EventFormPage } from '@/components/eventos/EventFormPage'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import { toFormValues, toPayload } from '@/components/eventos/eventFormValues'

type LoadStatus = 'loading' | 'not-found' | 'error' | 'ready'

export default function EditarEventoPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { user, status: userStatus } = useCurrentUser()
  const { addToast } = useToast()

  const [event, setEvent] = useState<EventData | null>(null)
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState({})

  useEffect(() => {
    let active = true

    async function loadEvent() {
      setLoadStatus('loading')

      try {
        const { data } = await getEventById(params.id)
        if (active) {
          setEvent(data)
          setLoadStatus('ready')
        }
      } catch (error) {
        if (!active) return

        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setLoadStatus('not-found')
        } else {
          setLoadStatus('error')
        }
      }
    }

    loadEvent()

    return () => {
      active = false
    }
  }, [params.id])

  async function handleUpdate(values: EventFormValues) {
    setIsSubmitting(true)
    setServerErrors({})

    try {
      await updateEvent(params.id, toPayload(values))

      addToast({
        type: 'success',
        title: 'Evento atualizado com sucesso!',
        description: 'As alterações já estão valendo.',
      })

      router.push(routes.eventos.detalhe(params.id))
    } catch (error) {
      const resposta = axios.isAxiosError(error) ? error.response?.data : undefined
      const issues = resposta?.issues as EventFieldIssues | undefined

      setServerErrors(issuesParaErros(issues))
      addToast({
        type: 'error',
        title: 'Não foi possível salvar as alterações',
        description:
          (resposta?.message as string | undefined) ?? 'Verifique os dados e tente novamente.',
      })
      setIsSubmitting(false)
    }
  }

  if (userStatus === 'loading' || loadStatus === 'loading') {
    return <EventStateMessage title="Carregando..." description="Buscando os dados do evento." />
  }

  if (userStatus === 'unauthenticated') {
    return (
      <EventStateMessage
        title="Você precisa estar logado"
        description="Faça login para editar este evento."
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

  if (loadStatus === 'not-found') {
    return (
      <EventStateMessage
        title="Evento não encontrado"
        description="O evento que você está tentando editar não existe ou foi removido."
      >
        <Link
          href={routes.meusEventos}
          className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
        >
          Voltar para meus eventos
        </Link>
      </EventStateMessage>
    )
  }

  if (loadStatus === 'error' || !event) {
    return (
      <EventStateMessage
        title="Não foi possível carregar o evento"
        description="Tente novamente em instantes."
      />
    )
  }

  // Espelha o ownershipMiddleware do backend: só o dono passa do PUT /events/:id.
  if (user?.id !== event.organizadorId) {
    return (
      <EventStateMessage
        title="Acesso restrito"
        description="Somente o organizador dono deste evento pode editá-lo."
      >
        <Link
          href={routes.eventos.detalhe(event.id)}
          className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
        >
          Ver o evento
        </Link>
      </EventStateMessage>
    )
  }

  return (
    <EventFormPage title="Editar evento" backHref={routes.meusEventos}>
      <EventForm
        initialValues={toFormValues(event)}
        submitLabel="Salvar alterações"
        isSubmitting={isSubmitting}
        serverErrors={serverErrors}
        onSubmit={handleUpdate}
        onCancel={() => router.push(routes.eventos.detalhe(event.id))}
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
