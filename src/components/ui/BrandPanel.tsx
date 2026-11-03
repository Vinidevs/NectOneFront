import { MapPin, Users, Calendar } from 'lucide-react'
import { BrandMark } from './BrandMark'

const features = [
  { icon: MapPin, text: 'Descubra eventos perto de você' },
  { icon: Users, text: 'Veja quem mais vai participar' },
  { icon: Calendar, text: 'Crie e gerencie sua comunidade' },
]

interface BrandPanelProps {
  /** Versão compacta usada na faixa do topo em telas pequenas: some com a lista de recursos. */
  compact?: boolean
}

export function BrandPanel({ compact = false }: BrandPanelProps) {
  return (
    <div className="flex max-w-md flex-col gap-6">
      <BrandMark />

      <h1 className={compact ? 'font-heading text-2xl font-bold text-white' : 'font-heading text-4xl font-bold text-white'}>
        Conecte pessoas, <span className="text-brand-gradient">eventos e comunidades</span>.
      </h1>

      {!compact && (
        <ul className="flex flex-col gap-4">
          {features.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-nect-white">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-nect-violet/15">
                <Icon className="size-4 text-nect-violet" />
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
