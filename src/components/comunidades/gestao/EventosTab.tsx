'use client';

import { useState, useEffect } from 'react';
import { Calendar, Loader2, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/ToastProvider';

interface Event {
  id: string;
  title: string;
  date?: string;
}

interface EventosTabProps {
  communityId: string;
}

export function EventosTab({ communityId }: EventosTabProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      try {
        const token = localStorage.getItem('nectone:token');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/communities/${communityId}/events`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error('Erro ao carregar eventos da comunidade.');

        const data = await res.json();
        setEvents(Array.isArray(data) ? data : data.events || []);
      } catch (err) {
        console.error(err);
        addToast?.({
          type: 'error',
          message: 'Não foi possível carregar os eventos da comunidade.',
        });
      } finally {
        setLoading(false);
      }
    }

    if (communityId) fetchEvents();
  }, [communityId]);

  if (loading) {
    return (
      <div className="flex h-48 w-full items-center justify-center">
        <Loader2 className="size-6 animate-spin text-nect-violet" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-nect-white">Eventos da Comunidade</h2>
        <button
          onClick={() => router.push(`/comunidades/criar-evento?communityId=${communityId}`)}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-gradient px-3.5 py-2 text-xs font-semibold text-nect-white hover:brightness-110"
        >
          <Plus className="size-4" />
          Novo Evento
        </button>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-nect-border bg-nect-card p-8 text-center text-sm text-nect-gray">
          <Calendar className="mx-auto size-10 opacity-40 mb-2" />
          Nenhum evento vinculado a esta comunidade.
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <div key={event.id} className="flex items-center justify-between rounded-xl border border-nect-border bg-nect-card p-4">
              <div>
                <h3 className="text-sm font-semibold text-nect-white">{event.title}</h3>
                {event.date && <p className="text-xs text-nect-gray mt-0.5">{event.date}</p>}
              </div>
              <button
                onClick={() => router.push(`/meus-eventos/${event.id}`)}
                className="text-xs font-semibold text-nect-violet hover:underline"
              >
                Gerenciar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}