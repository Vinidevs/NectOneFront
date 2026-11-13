import { Clock, Flame, Radio, Sunrise, TicketX, Timer } from 'lucide-react'
import type { Selo } from '@/lib/selos'
import { cn } from '@/lib/utils'

const ESTILO: Record<Selo['tipo'], { icone: typeof Flame; classe: string }> = {
  agora: { icone: Radio, classe: 'border-nect-coral/50 bg-nect-coral/20 text-nect-white' },
  hoje: { icone: Clock, classe: 'border-nect-violet/40 bg-nect-violet/20 text-nect-white' },
  amanha: { icone: Sunrise, classe: 'border-nect-border bg-nect-bg/80 text-nect-white' },
  em_alta: { icone: Flame, classe: 'border-nect-coral/40 bg-nect-bg/80 text-nect-white' },
  ultimas_vagas: { icone: Timer, classe: 'border-nect-lilac/40 bg-nect-bg/80 text-nect-white' },
  esgotado: { icone: TicketX, classe: 'border-nect-border bg-nect-bg/80 text-nect-gray' },
}

/** Selo de urgência/popularidade: ícone + texto, nunca só cor. */
export function SeloEvento({ selo, className }: { selo: Selo; className?: string }) {
  const { icone: Icone, classe } = ESTILO[selo.tipo]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur',
        classe,
        className,
      )}
    >
      <Icone
        className={cn(
          'size-3.5',
          selo.tipo === 'agora' || selo.tipo === 'em_alta' ? 'text-nect-coral' : 'text-nect-lilac',
          selo.tipo === 'agora' && 'motion-safe:animate-pulse',
        )}
      />
      {selo.texto}
    </span>
  )
}
