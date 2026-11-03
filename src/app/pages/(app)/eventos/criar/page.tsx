'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { routes } from '@/lib/routes'
import { OrganizerRoute } from '@/components/auth/OrganizerRoute'
import { createEvent, type EventFieldIssues } from '@/api/events'
import { useToast } from '@/components/ui/ToastProvider'
import { EventForm, emptyEventForm, issuesParaErros, type EventFormValues } from '@/components/eventos/EventForm'
import { EventFormPage } from '@/components/eventos/EventFormPage'
import { toPayload } from '@/components/eventos/eventFormValues'
import { lerErroDaApi } from '@/lib/apiError'

export default function CriarEventoPage() {
  return (
    <OrganizerRoute>
      {/* useSearchParams (?comunidade= vindo da gestão da comunidade) precisa de Suspense. */}
      <Suspense>
        <CriarEvento />
      </Suspense>
    </OrganizerRoute>
  )
}

function CriarEvento() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { addToast } = useToast()
  const comunidadeId = searchParams.get('comunidade') ?? ''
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

      router.push(routes.gestaoEvento(data.id))
    } catch (error) {
      const { message, issues } = lerErroDaApi<EventFieldIssues>(error)
      setServerErrors(issuesParaErros(issues))
      addToast({
        type: 'error',
        title: 'Não foi possível criar o evento',
        description: message ?? 'Verifique os dados e tente novamente.',
      })
      setIsSubmitting(false)
    }
  }

  return (
    <EventFormPage title="Criar evento" backHref={routes.meusEventos}>
      <EventForm
        initialValues={{ ...emptyEventForm, comunidadeId }}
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
