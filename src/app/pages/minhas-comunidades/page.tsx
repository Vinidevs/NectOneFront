'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Users, Calendar, Loader2, ArrowRight } from 'lucide-react';
import { OrganizerRoute } from '@/components/auth/OrganizerRoute';
import { useToast } from '@/components/ui/ToastProvider';
import { getCapaFallback } from '@/lib/capa';

interface CommunityMine {
  id: string;
  name: string;
  description: string;
  coverUrl?: string;
  followersCount: number;
  eventsCount?: number;
}

export default function MinhasComunidadesPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [communities, setCommunities] = useState<CommunityMine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMyCommunities() {
      try {
        const token = localStorage.getItem('nectone:token');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/communities/mine`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error('Falha ao carregar suas comunidades.');

        const data = await res.json();
        setCommunities(Array.isArray(data) ? data : data.communities || []);
      } catch (err) {
        console.error(err);
        addToast({
          type: 'error',
          title: 'Não foi possível carregar suas comunidades.',
        });
      } finally {
        setLoading(false);
      }
    }

    fetchMyCommunities();
  }, []);

  return (
    <OrganizerRoute>
      <main className="min-h-screen bg-nect-background px-4 py-8 md:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Header da Tela */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-nect-white">Minhas Comunidades</h1>
              <p className="text-sm text-nect-gray mt-1">
                Gerencie as comunidades que você criou e acompanha no NectOne.
              </p>
            </div>
            <button
              onClick={() => router.push('/pages/comunidades/criar')}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-nect-white shadow-md transition-all hover:brightness-110"
            >
              <Plus className="size-4" />
              Nova Comunidade
            </button>
          </div>

          {/* Listagem / Loading / State Vazio */}
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="size-8 animate-spin text-nect-violet" />
            </div>
          ) : communities.length === 0 ? (
            <div className="rounded-2xl border border-nect-border bg-nect-card p-12 text-center">
              <Users className="mx-auto size-12 text-nect-gray opacity-40 mb-3" />
              <h3 className="text-lg font-semibold text-nect-white">Nenhuma comunidade criada</h3>
              <p className="text-sm text-nect-gray mt-1 mb-6">
                Você ainda não possui comunidades cadastradas sob sua gestão.
              </p>
              <button
                onClick={() => router.push('/pages/comunidades/criar')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-nect-border bg-nect-card px-4 py-2 text-xs font-semibold text-nect-white hover:border-nect-violet"
              >
                Criar minha primeira comunidade
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {communities.map((item) => {
                const coverBackground =
                  getCapaFallback?.(item.id || item.name) ||
                  'linear-gradient(to right, #9333ea, #4f46e5)';

                return (
                  <div
                    key={item.id}
                    onClick={() => router.push(`/pages/comunidades/${item.id}/gestao`)}
                    className="group cursor-pointer overflow-hidden rounded-2xl border border-nect-border bg-nect-card transition-all duration-200 hover:-translate-y-1 hover:border-nect-violet/50 hover:shadow-xl"
                  >
                    {/* Capa com Fallback */}
                    <div className="relative h-36 w-full overflow-hidden">
                      {item.coverUrl ? (
                        <img
                          src={item.coverUrl}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center text-white"
                          style={{ backgroundImage: coverBackground }}
                        >
                          <Users className="size-8 opacity-50" />
                        </div>
                      )}
                    </div>

                    {/* Conteúdo do Card Inteiro Clicável */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-start justify-between">
                        <h2 className="text-base font-bold text-nect-white group-hover:text-nect-violet transition-colors line-clamp-1">
                          {item.name}
                        </h2>
                        <ArrowRight className="size-4 text-nect-gray group-hover:text-nect-violet transition-colors" />
                      </div>

                      <p className="text-xs text-nect-gray line-clamp-2">
                        {item.description}
                      </p>

                      <div className="flex items-center gap-4 pt-2 text-xs text-nect-gray border-t border-nect-border/60">
                        <span className="flex items-center gap-1.5">
                          <Users className="size-3.5 text-nect-violet" />
                          {item.followersCount || 0} seguidores
                        </span>
                        {item.eventsCount !== undefined && (
                          <span className="flex items-center gap-1.5">
                            <Calendar className="size-3.5 text-nect-violet" />
                            {item.eventsCount} eventos
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </OrganizerRoute>
  );
}