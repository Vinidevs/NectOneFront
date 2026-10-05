'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { getEventById, updateEvent, type Event } from '@/api/events'
import { Card } from '@/components/ui/Card'
import { useToast } from '@/components/ui/ToastProvider'
import { EventForm, type EventFormValues } from '@/components/eventos/EventForm'

type LoadStatus = 'loading' | 'not-found' | 'error' | 'ready'

function toFormValues(event: Event): EventFormValues {
  return {
    titulo: event.titulo,
    descricao: event.descricao,
    categoria: event.categoria,
    local: event.local,
    dataHora: event.dataHora.slice(0, 16),
    capacidade: event.capacidade ? String(event.capacidade) : '',
    imagemCapa: event.imagemCapa ?? '',
  }
}

export default function EditarEventoPage() {
  const params = useParams<{ id: string }>()
  const { user, status: userStatus } = useCurrentUser()
  const { addToast } = useToast()

  const [event, setEvent] = useState<Event | null>(null)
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

  if (userStatus === 'loading' || loadStatus === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-400">Carregando...</p>
      </div>
    )
  }

  if (userStatus === 'unauthenticated') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-center">
        <h1 className="text-2xl font-bold text-white">Você precisa estar logado</h1>
        <p className="text-slate-400">Faça login para editar este evento.</p>
        <Link href="/pages/autenticacao/login" className="text-violet-400 hover:text-violet-300">
          Ir para o login
        </Link>
      </div>
    )
  }

  if (loadStatus === 'not-found') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-2xl font-bold text-white">Evento não encontrado</h1>
        <p className="text-slate-400">O evento que você está tentando editar não existe ou foi removido.</p>
      </div>
    )
  }

  if (loadStatus === 'error' || !event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-2xl font-bold text-white">Não foi possível carregar o evento</h1>
        <p className="text-slate-400">Tente novamente em instantes.</p>
      </div>
    )
  }

  if (user?.id !== event.organizadorId) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-2xl font-bold text-white">Acesso restrito</h1>
        <p className="text-slate-400">Somente o organizador dono deste evento pode editá-lo.</p>
      </div>
    )
  }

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
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (error.response?.data?.message as string | undefined)
        : undefined

      addToast({
        type: 'error',
        title: 'Não foi possível salvar as alterações',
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
          <h1 className="text-2xl font-bold text-white">Editar evento</h1>
          <p className="mt-1 text-sm text-slate-400">Atualize os dados do seu evento.</p>
        </div>

        <EventForm
          initialValues={toFormValues(event)}
          submitLabel="Salvar alterações"
          isSubmitting={isSubmitting}
          onSubmit={handleUpdate}
        />
      </Card>
    </div>
  )
}