import { CalendarCheck, Compass, Ticket, Users, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { routes } from '@/lib/routes'

interface NavItem {
  href: string
  label: string
  /** Rótulo curto da BottomNav, onde a largura é de 1/3 da tela. */
  shortLabel: string
  icon: LucideIcon
  visivelPara: 'todos' | 'logado' | 'organizador'
}

// Criar evento mora em /pages/eventos/criar, mas pertence a "Meus eventos".
const telaDeGestao = /^\/pages\/eventos\/criar\/?$/

export function isNavItemActive(href: string, pathname: string) {
  if (href === routes.meusEventos && telaDeGestao.test(pathname)) return true
  if (href === routes.eventos.lista && telaDeGestao.test(pathname)) return false
  return pathname === href || pathname.startsWith(`${href}/`)
}

const navItems: NavItem[] = [
  { href: routes.eventos.lista, label: 'Eventos', shortLabel: 'Eventos', icon: Compass, visivelPara: 'todos' },
  
  // 👇 NOVO ITEM AQUI
  { href: routes.comunidades.lista, label: 'Comunidades', shortLabel: 'Comunidades', icon: Users, visivelPara: 'todos' },
  // 👆 FIM DO NOVO ITEM

  {
    href: routes.minhasInscricoes,
    label: 'Minhas inscrições',
    shortLabel: 'Inscrições',
    icon: Ticket,
    visivelPara: 'logado',
  },
  {
    href: routes.meusEventos,
    label: 'Meus eventos',
    shortLabel: 'Meus eventos',
    icon: CalendarCheck,
    visivelPara: 'organizador',
  },
]

/**
 * Itens da Sidebar e da BottomNav. "Minhas inscrições" vale para qualquer conta
 * (organizador também se inscreve em evento dos outros); "Meus eventos" só para
 * organizador, já que a página é protegida pelo OrganizerRoute.
 */
export function useNavItems() {
  const { isAuthenticated, isOrganizer } = useAuth()

  return navItems.filter(
    (item) =>
      item.visivelPara === 'todos' ||
      (item.visivelPara === 'logado' && isAuthenticated) ||
      (item.visivelPara === 'organizador' && isOrganizer),
  )
}