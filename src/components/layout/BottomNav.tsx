'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, CalendarCheck, Ticket } from 'lucide-react';
import { cn } from '@/lib/utils';
import { routes } from '@/lib/routes'

const navItems = [
  { href: routes.eventos.lista, label: 'Eventos', icon: Compass },
  { href: routes.meusEventos, label: 'Meus eventos', icon: CalendarCheck },
  { href: routes.minhasInscricoes, label: 'Inscrições', icon: Ticket },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex items-stretch border-t border-nect-border bg-nect-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors duration-200',
              active ? 'text-nect-violet' : 'text-nect-gray'
            )}
          >
            {active && (
              <span className="absolute top-0 h-0.5 w-8 -translate-y-px rounded-full bg-brand-gradient" />
            )}
            <Icon className={cn('size-5 transition-transform duration-200', active && 'scale-110')} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}