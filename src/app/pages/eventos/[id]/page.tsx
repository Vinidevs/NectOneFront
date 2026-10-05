'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import axios from 'axios'
import { getEventById, type Event } from '@/api/events'
import { Card } from '@/components/ui/Card'
import { Calendar, MapPin, Users, Eye } from 'lucide-react'

type RequestState = 'loading' | 'success' | 'not-found' | 'error'

export default function EventoDetalhePage() {
  const params = useParams<{ id: string }>()
  const [event, setEvent] = useState<Event | null>(null)
  const [status, setStatus] = useState<RequestState>('loading')

  useEffect(() => {
    let active = true

    async function loadEvent() {
      setStatus('loading')

      try {
        const { data } = await getEventById(params.id)
        if (active) {
          setEvent(data)
          setStatus('success')
        }
      } catch (error) {
        if (!active) return

        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setStatus('not-found')
        } else {
          setStatus('error')
        }
      }
    }

    loadEvent()

    return () => {
      active = false
    }
  }, [params.id])

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-400">Carregando evento...</p>
      </div>
    )
  }

  if (status === 'not-found') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-2xl font-bold text-white">Evento não encontrado</h1>
        <p className="text-slate-400">O evento que você está procurando não existe ou foi removido.</p>
      </div>
    )
  }

  if (status === 'error' || !event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-2xl font-bold text-white">Não foi possível carregar o evento</h1>
        <p className="text-slate-400">Tente novamente em instantes.</p>
      </div>
    )
  }

  const dataFormatada = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(event.dataHora))

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Card className="flex flex-col gap-6">
        {event.imagemCapa && (
          <img
            src={event.imagemCapa}
            alt={event.titulo}
            className="h-64 w-full rounded-xl object-cover"
          />
        )}

        <div className="flex flex-col gap-2">
          <span className="w-fit rounded-full bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-400">
            {event.categoria}
          </span>
          <h1 className="font-heading text-3xl font-bold text-white">{event.titulo}</h1>
        </div>

        <div className="flex flex-col gap-3 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="size-4 text-violet-400" />
            <span>{dataFormatada}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-violet-400" />
            <span>{event.local}</span>
          </div>
          {event.capacidade !== null && (
            <div className="flex items-center gap-2">
              <Users className="size-4 text-violet-400" />
              <span>{event.capacidade} vagas</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Eye className="size-4 text-violet-400" />
            <span>{event.contadorVisualizacoes} visualizações</span>
          </div>
        </div>

        <p className="text-slate-300">{event.descricao}</p>

        <div className="border-t border-nect-border pt-4 text-sm text-slate-400">
          Organizado por <span className="text-white">{event.organizador.name}</span>
        </div>
      </Card>
    </div>
  )
}