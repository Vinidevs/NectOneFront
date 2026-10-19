'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Compass, CalendarCheck, LogOut, Ticket } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { cn } from '@/lib/utils';
import { routes } from '@/lib/routes'

const navItems = [
  { href: routes.eventos.lista, label: 'Eventos', icon: Compass },
  { href: routes.meusEventos, label: 'Meus eventos', icon: CalendarCheck },
  { href: routes.minhasInscricoes, label: 'Minhas inscrições', icon: Ticket },
];

interface StoredUser {
  name: string;
  email: string;
  role: string;
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem('nectone:user');
    if (!raw) return;

    try {
      setUser(JSON.parse(raw));
    } catch {
      setUser(null);
    }
  }, []);

  const handleLogout = () => {
    window.localStorage.removeItem('nectone:token');
    window.localStorage.removeItem('nectone:user');
    router.push(routes.autenticacao.login);
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .slice(0, 2)
        .map((parte) => parte[0])
        .join('')
        .toUpperCase()
    : '?';

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-nect-border bg-nect-card/80 backdrop-blur-xl md:flex">
      <div className="px-6 py-6">
        <BrandMark className="h-7" />
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'group relative flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-nect-violet/15 text-nect-violet'
                  : 'text-nect-gray hover:bg-white/5 hover:text-nect-white'
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-brand-gradient" />
              )}
              <Icon
                className={cn(
                  'size-[18px] shrink-0 transition-transform duration-200',
                  active ? 'text-nect-violet' : 'group-hover:scale-110'
                )}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mx-3 mb-4 flex items-center gap-3 rounded-xl border border-nect-border bg-black/20 p-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient font-heading text-xs font-bold text-nect-white">
          {initials}
        </span>
        <div className="flex-1 overflow-hidden">
          <p className="truncate text-sm font-medium text-nect-white">{user?.name ?? 'Minha conta'}</p>
          <p className="truncate text-xs text-nect-gray">{user?.email ?? ''}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          title="Sair"
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-nect-gray transition-colors duration-200 hover:bg-rose-500/10 hover:text-rose-400"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </aside>
  );
}