import { CalendarCheck, Compass, LayoutDashboard, Shapes, Ticket, UsersRound, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { routes } from '@/lib/routes'

interface NavItem {
  href: string
  label: string
  /** Rótulo curto da BottomNav, onde cada item tem só uma fração da largura. */
  shortLabel: string
  icon: LucideIcon
  visivelPara: 'todos' | 'logado' | 'organizador'
  /** false = só na Sidebar; no celular fica no menu da conta (a BottomNav cabe 5 itens). */
  bottomNav?: boolean
}

// Telas que moram fora da pasta do item, mas pertencem a ele no menu.
const criarEvento = /^\/pages\/eventos\/criar\/?$/
const criarComunidade = /^\/pages\/comunidades\/criar\/?$/

export function isNavItemActive(href: string, pathname: string) {
  if (href === routes.meusEventos && criarEvento.test(pathname)) return true
  if (href === routes.eventos.lista && criarEvento.test(pathname)) return false
  if (href === routes.minhasComunidades && criarComunidade.test(pathname)) return true
  if (href === routes.comunidades.lista && criarComunidade.test(pathname)) return false
  return pathname === href || pathname.startsWith(`${href}/`)
}

const navItems: NavItem[] = [
  { href: routes.eventos.lista, label: 'Eventos', shortLabel: 'Eventos', icon: Compass, visivelPara: 'todos' },
  {
    href: routes.comunidades.lista,
    label: 'Comunidades',
    shortLabel: 'Comunidades',
    icon: UsersRound,
    visivelPara: 'todos',
  },
  {
    href: routes.minhasInscricoes,
    label: 'Minhas inscrições',
    shortLabel: 'Inscrições',
    icon: Ticket,
    visivelPara: 'logado',
  },
  {
    href: routes.dashboard,
    label: 'Painel',
    shortLabel: 'Painel',
    icon: LayoutDashboard,
    visivelPara: 'organizador',
  },
  {
    href: routes.meusEventos,
    label: 'Meus eventos',
    shortLabel: 'Meus eventos',
    icon: CalendarCheck,
    visivelPara: 'organizador',
  },
  {
    href: routes.minhasComunidades,
    label: 'Minhas comunidades',
    shortLabel: 'Minhas comunidades',
    icon: Shapes,
    visivelPara: 'organizador',
    bottomNav: false,
  },
]

/**
 * Itens da Sidebar e da BottomNav. Eventos e Comunidades são públicos; "Minhas
 * inscrições" vale para qualquer conta (organizador também se inscreve em evento
 * dos outros); as telas de gestão só para organizador, já que são protegidas
 * pelo OrganizerRoute.
 */
export function useNavItems({ bottomNav = false }: { bottomNav?: boolean } = {}) {
  const { isAuthenticated, isOrganizer } = useAuth()

  return navItems.filter(
    (item) =>
      (!bottomNav || item.bottomNav !== false) &&
      (item.visivelPara === 'todos' ||
        (item.visivelPara === 'logado' && isAuthenticated) ||
        (item.visivelPara === 'organizador' && isOrganizer)),
  )
}

/** Itens que ficaram de fora da BottomNav: aparecem no menu da conta do celular. */
export function useNavItemsForaDaBottomNav() {
  const { isOrganizer } = useAuth()
  return navItems.filter((item) => item.bottomNav === false && (item.visivelPara !== 'organizador' || isOrganizer))
}
