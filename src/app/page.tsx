import { redirect } from 'next/navigation'
import { routes } from '@/lib/routes'

export default function Home() {
  // A vitrine de eventos é pública: quem chega pela raiz já vê o que está acontecendo.
  redirect(routes.eventos.lista)
}
