'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { getRecommendedEvents, type EventoRecomendado } from '@/api/events'
import { useAuth } from '@/contexts/AuthContext'
import EventCard from '@/components/ui/EventCard'
import type { Coordenadas } from '@/lib/geo'

/**
 * Faixa "Para você" no topo da vitrine. Cada card diz por que foi escolhido
 * (comunidade seguida, categoria favorita, distância, movimento), e a lista
 * muda quando a pessoa entra na conta ou libera a localização.
 */
export function ParaVoce({ coordenadas }: { coordenadas: Coordenadas | null }) {
  const { status, user } = useAuth()
  const [itens, setItens] = useState<EventoRecomendado[] | null>(null)
  const [personalizado, setPersonalizado] = useState(false)
  const trilho = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'loading') return
    let ativo = true
    getRecommendedEvents({ lat: coordenadas?.lat, lng: coordenadas?.lng, limite: 10 })
      .then(({ data }) => {
        if (!ativo) return
        setItens(data.data)
        setPersonalizado(data.personalizado)
      })
      .catch(() => ativo && setItens([]))
    return () => {
      ativo = false
    }
  }, [status, user?.id, coordenadas?.lat, coordenadas?.lng])

  if (itens !== null && itens.length === 0) return null

  const rolar = (direcao: 1 | -1) =>
    trilho.current?.scrollBy({ left: direcao * trilho.current.clientWidth * 0.85, behavior: 'smooth' })

  return (
    <section className="mt-10" aria-labelledby="para-voce">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id="para-voce" className="flex items-center gap-2 font-heading text-xl font-extrabold">
            <Sparkles className="size-5 text-nect-coral" />
            Para você
          </h2>
          <p className="mt-0.5 text-sm text-nect-gray">
            {personalizado
              ? 'Escolhidos pelo que você curte, pelas comunidades que segue e pelo que está perto.'
              : 'Os próximos eventos mais procurados. Entre e libere a localização para recomendações sob medida.'}
          </p>
        </div>
        <div className="hidden shrink-0 gap-2 md:flex">
          {([-1, 1] as const).map((direcao) => (
            <button
              key={direcao}
              type="button"
              onClick={() => rolar(direcao)}
              aria-label={direcao === 1 ? 'Ver mais recomendações' : 'Voltar'}
              className="grid size-9 cursor-pointer place-items-center rounded-full border border-nect-border text-nect-gray transition-colors hover:bg-white/5 hover:text-nect-white"
            >
              {direcao === 1 ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={trilho}
        className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0"
      >
        {itens === null
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-80 w-72 shrink-0 animate-pulse rounded-2xl border border-nect-border bg-nect-card" />
            ))
          : itens.map((evento) => (
              <div key={evento.id} className="w-72 shrink-0 snap-start">
                <EventCard evento={evento} motivo={evento.motivo?.texto} />
              </div>
            ))}
      </div>
    </section>
  )
}
