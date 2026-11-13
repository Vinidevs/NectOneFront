import Link from 'next/link'
import { ArrowRight, Star, Users } from 'lucide-react'
import { EventData } from '@/api/events'
import { routes } from '@/lib/routes'
import { rotuloPreco } from '@/lib/formatters'
import { capaBackground } from '@/lib/capa'
import { cn } from '@/lib/utils'

interface EventCardProps {
  evento: EventData
  /** Esmaece o card (ex: evento que já aconteceu). */
  apagado?: boolean
}

const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export default function EventCard({ evento, apagado }: EventCardProps) {
  const dataObj = new Date(evento.dataHora)
  const dia = dataObj.getDate().toString().padStart(2, '0')
  const mes = meses[dataObj.getMonth()]
  const hora = dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  const precoFinal = rotuloPreco(evento)
  const temAvaliacao = evento.avaliacaoMedia !== null && evento.avaliacaoMedia !== undefined

  return (
    <Link
      href={routes.eventos.detalhe(evento.id)}
      className={cn(
        'group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-nect-border bg-nect-card shadow-[0_18px_40px_-28px_rgba(0,0,0,1)] transition-all duration-300 hover:-translate-y-1 hover:border-nect-violet',
        apagado && 'opacity-80 hover:opacity-100',
      )}
    >
      <div
        className="relative aspect-[2/1] bg-cover bg-center"
        style={{ backgroundImage: capaBackground(evento.imagemCapa) }}
      >
        <span className="absolute left-3 top-3 rounded-full border border-nect-border bg-nect-bg/70 px-3 py-1 text-xs font-semibold text-nect-lilac backdrop-blur">
          {evento.categoria}
        </span>
        {temAvaliacao && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-nect-border bg-nect-bg/70 px-2.5 py-1 text-xs font-semibold text-nect-white backdrop-blur">
            <Star className="size-3.5 text-nect-coral" fill="currentColor" strokeWidth={0} />
            {evento.avaliacaoMedia!.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}
            <span className="sr-only">de 5, {evento.totalAvaliacoes} avaliações</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 font-heading text-lg font-bold leading-snug text-nect-white">{evento.titulo}</h3>
        <p className="mt-1 truncate text-sm text-nect-gray">{evento.local}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-nect-gray">
          <span className="rounded-lg border border-nect-border bg-nect-bg px-2 py-1">
            {dia} {mes}
          </span>
          <span className="rounded-lg border border-nect-border bg-nect-bg px-2 py-1">{hora}</span>
          {!!evento.inscritos && (
            <span className="inline-flex items-center gap-1 px-1">
              <Users className="size-3.5" />
              {evento.inscritos} {evento.inscritos === 1 ? 'inscrito' : 'inscritos'}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between pt-5">
          <span className={`text-sm font-semibold ${precoFinal === 'Gratuito' ? 'text-nect-coral' : 'text-nect-white'}`}>
            {precoFinal}
          </span>
          <span className="grid size-9 place-items-center rounded-full bg-nect-violet text-nect-white transition-shadow duration-300 group-hover:shadow-[0_8px_20px_-4px_rgba(108,77,246,.9)]">
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}
