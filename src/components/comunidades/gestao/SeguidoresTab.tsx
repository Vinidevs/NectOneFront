'use client';

import { useState, useEffect } from 'react';
import { Users, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';

interface Follower {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
}

interface SeguidoresTabProps {
  communityId: string;
}

export function SeguidoresTab({ communityId }: SeguidoresTabProps) {
  const { addToast } = useToast();
  const [followers, setFollowers] = useState<Follower[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFollowers() {
      try {
        const token = localStorage.getItem('nectone:token');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/communities/${communityId}/followers`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error('Erro ao carregar seguidores.');

        const data = await res.json();
        setFollowers(Array.isArray(data) ? data : data.followers || []);
      } catch (err) {
        console.error(err);
        addToast?.({
          type: 'error',
          message: 'Não foi possível carregar a lista de seguidores.',
        });
      } finally {
        setLoading(false);
      }
    }

    if (communityId) fetchFollowers();
  }, [communityId]);

  if (loading) {
    return (
      <div className="flex h-48 w-full items-center justify-center">
        <Loader2 className="size-6 animate-spin text-nect-violet" />
      </div>
    );
  }

  if (followers.length === 0) {
    return (
      <div className="rounded-2xl border border-nect-border bg-nect-card p-8 text-center text-sm text-nect-gray">
        <Users className="mx-auto size-10 opacity-40 mb-2" />
        Esta comunidade ainda não possui seguidores.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-nect-white">Seguidores ({followers.length})</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {followers.map((user) => (
          <div key={user.id} className="flex items-center gap-3 rounded-xl border border-nect-border bg-nect-card p-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-nect-violet/20 font-semibold text-sm text-nect-violet">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-nect-white truncate">{user.name}</p>
              {user.email && <p className="text-xs text-nect-gray truncate">{user.email}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}