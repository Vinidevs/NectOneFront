'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { isNavItemActive, useNavItems } from './navItems';

export function BottomNav() {
  const pathname = usePathname();
  const navItems = useNavItems({ bottomNav: true });

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex items-stretch border-t border-nect-border bg-nect-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      {navItems.map(({ href, shortLabel, icon: Icon }) => {
        const active = isNavItemActive(href, pathname);

        return (
          <Link
            key={href}
            href={href}
            className={cn(
              // Alinhado pelo topo: com 5 itens um rótulo pode quebrar em duas linhas sem desalinhar os ícones.
              'relative flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-start gap-1 px-1 pb-2 pt-2.5 text-center text-[10.5px] font-medium leading-tight transition-colors duration-200',
              active ? 'text-nect-violet' : 'text-nect-gray'
            )}
          >
            {active && (
              <span className="absolute top-0 h-0.5 w-8 -translate-y-px rounded-full bg-brand-gradient" />
            )}
            <Icon className={cn('size-5 shrink-0 transition-transform duration-200', active && 'scale-110')} />
            <span className="line-clamp-2">{shortLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}
