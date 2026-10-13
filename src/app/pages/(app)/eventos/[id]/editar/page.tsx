'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { ArrowLeft } from 'lucide-react'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { getEventById, updateEvent, type EventData } from '@/api/events'
import { useToast } from '@/components/ui/ToastProvider'
import { EventForm, type EventFormValues } from '@/components/eventos/EventForm'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import { routes } from '@/lib/routes'

type LoadStatus = 'loading' | 'not-found' | 'error' | 'ready'

/**
 * O backend devolve dataHora em ISO/UTC; o input datetime-local precisa de
 * "YYYY-MM-DDTHH:mm" no fuso local — por isso o ajuste pelo offset.
 */
function toLocalDateTimeInput(isoDate: string) {
  const date = new Date(isoDate)
  const offsetMs = date.getTimezoneOffset() * 60 * 1000
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16)
}

function toFormValues(event: EventData): EventFormValues {
  return {
    titulo: event.titulo,
    descricao: event.descricao,
    categoria: event.categoria,
    local: event.local,
    dataHora: toLocalDateTimeInput(event.dataHora),
    capacidade: event.capacidade ? String(event.capacidade) : '',
    imagemCapa: event.imagemCapa ?? '',
  }
}

export default function EditarEventoPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { user, status: userStatus } = useCurrentUser()
  const { addToast } = useToast()

  const [event, setEvent] = useState<EventData | null>(null)
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading')
  const [isSubmitting, setIsSubmitting] = useState(false)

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

    try {
      await updateEvent(params.id, {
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
        title: 'Evento atualizado!',
        description: 'As alterações foram salvas com sucesso.',
      })

      router.push(routes.eventos.detalhe(params.id))
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (error.response?.data?.message as string | undefined)
        : undefined

      addToast({
        type: 'error',
        title: 'Não foi possível salvar as alterações',
        description: message ?? 'Verifique os dados e tente novamente.',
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
            Editar <span className="text-nect-violet">evento</span>
          </h1>
          <p className="mt-1 text-sm text-nect-gray">Atualize os dados do seu evento.</p>
        </div>

        <div className="mt-6">
          <EventForm
            initialValues={toFormValues(event)}
            submitLabel="Salvar alterações"
            isSubmitting={isSubmitting}
            onSubmit={handleUpdate}
          />
        </div>
      </div>
    </div>
  )
}
