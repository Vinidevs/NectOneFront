import type { ReactNode } from 'react'

interface EventStateMessageProps {
  title: string
  description: string
  children?: ReactNode
}

/**
 * Bloco de estado (carregando / não encontrado / sem permissão) usado pelas telas
 * de evento. Fica centralizado na área de conteúdo do AppShell, não na viewport
 * inteira — a sidebar continua visível ao lado.
 */
export function EventStateMessage({ title, description, children }: EventStateMessageProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center gap-2 px-5 py-28 text-center">
      <h1 className="font-heading text-2xl font-extrabold text-nect-white">{title}</h1>
      <p className="text-sm text-nect-gray">{description}</p>
      {children}
    </div>
  )
}
