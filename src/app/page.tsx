'use client'
import { Sparkles } from 'lucide-react'

import { Button } from '../components/ui/Button'

export default function Home() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-center gap-2 text-indigo-400">
        <Sparkles className="size-5" />
        <span className="text-xs font-medium uppercase tracking-widest">Setup concluído</span>
      </div>
      <h1 className="text-3xl font-semibold text-white">NectOne — Front configurado</h1>
      <p className="max-w-xl text-sm text-slate-400">
        Next.js + TypeScript, Tailwind CSS, next/navigation, Axios e Lucide Icons prontos. As
        telas do produto (eventos, inscrições, comunidades e dashboard) ainda não foram
        implementadas.
      </p>
      <Button>Botão de exemplo</Button>
    </section>
  )
}
