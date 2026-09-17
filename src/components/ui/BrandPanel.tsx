import { MapPin, Users, Calendar } from 'lucide-react'
import { BrandMark } from './BrandMark'

const features = [
  { icon: MapPin, text: 'Descubra eventos perto de você' },
  { icon: Users, text: 'Veja quem mais vai participar' },
  { icon: Calendar, text: 'Crie e gerencie sua comunidade' },
]

export function BrandPanel() {
  return (
    <div className="flex max-w-md flex-col gap-8">
      <BrandMark />

      <h1 className="font-heading text-4xl font-bold text-white">
        Conecte pessoas, <span className="text-brand-gradient">eventos</span> e comunidades.
      </h1>

      <ul className="flex flex-col gap-4">
        {features.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-slate-300">
            <Icon className="size-5 text-violet-400" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}