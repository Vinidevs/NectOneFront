'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname, useParams } from 'next/navigation';
import { Edit3, ExternalLink, Trash2, FileText, Calendar, Users, Loader2 } from 'lucide-react';
import { OrganizerRoute } from '@/components/auth/OrganizerRoute';
import { useToast } from '@/components/ui/ToastProvider';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { EditarComunidadeTab } from '@/components/comunidades/gestao/EditarComunidadeTab';
import { EventosTab } from '@/components/comunidades/gestao/EventosTab';
import { SeguidoresTab } from '@/components/comunidades/gestao/SeguidoresTab';

interface CommunityDetail {
  id: string;
  name: string;
  description: string;
  coverUrl?: string;
  followersCount: number;
}

export default function GestaoComunidadePage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const communityId = params?.id as string;
  const { addToast } = useToast();

  const [community, setCommunity] = useState<CommunityDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Controle das abas e edição via URL (?aba= & ?editar=1)
  const activeTab = searchParams.get('aba') || 'detalhes';
  const isEditing = searchParams.get('editar') === '1';

  const setQueryParams = (aba: string, editar?: boolean) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    current.set('aba', aba);
    if (editar) {
      current.set('editar', '1');
    } else {
      current.delete('editar');
    }
    const query = current.toString();
    router.push(`${pathname}?${query}`);
  };

  useEffect(() => {
    async function loadCommunityData() {
      try {
        const token = localStorage.getItem('nectone:token');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/communities/${communityId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error('Erro ao carregar comunidade.');

        const data = await res.json();
        setCommunity(data);
      } catch (err) {
        console.error(err);
        addToast?.({
          type: 'error',
          message: 'Não foi possível carregar os detalhes da comunidade.',
        });
      } finally {
        setLoading(false);
      }
    }

    if (communityId) {
      loadCommunityData();
    }
  }, [communityId]);

  const handleDeleteCommunity = async () => {
    setIsDeleting(true);
    try {
      const token = localStorage.getItem('nectone:token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/communities/${communityId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Falha ao excluir comunidade.');

      addToast?.({
        type: 'success',
        message: 'Comunidade excluída com sucesso.',
      });

      router.push('/minhas-comunidades');
    } catch (err) {
      console.error(err);
      addToast?.({
        type: 'error',
        message: 'Ocorreu um erro ao excluir a comunidade.',
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (loading) {
    return (
      <OrganizerRoute>
        <div className="flex min-h-screen items-center justify-center bg-nect-background">
          <Loader2 className="size-8 animate-spin text-nect-violet" />
        </div>
      </OrganizerRoute>
    );
  }

  return (
    <OrganizerRoute>
      <main className="min-h-screen bg-nect-background px-4 py-8 md:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Cabeçalho da Comunidade & Ações */}
          <div className="rounded-2xl border border-nect-border bg-nect-card p-6 shadow-xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <span className="text-xs font-semibold text-nect-violet uppercase tracking-wider">
                  Gestão de Comunidade
                </span>
                <h1 className="text-2xl font-bold text-nect-white mt-0.5">{community?.name}</h1>
              </div>

              {/* Botões: Editar / Ver Pública / Excluir */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setQueryParams('detalhes', !isEditing)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-nect-border bg-nect-card px-3.5 py-2 text-xs font-semibold text-nect-white transition-all hover:border-nect-violet hover:text-nect-violet"
                >
                  <Edit3 className="size-4" />
                  {isEditing ? 'Cancelar Edição' : 'Editar'}
                </button>

                <button
                  onClick={() => router.push(`/comunidades/${communityId}`)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-nect-border bg-nect-card px-3.5 py-2 text-xs font-semibold text-nect-white transition-all hover:border-nect-violet hover:text-nect-violet"
                >
                  <ExternalLink className="size-4" />
                  Ver página pública
                </button>

                <button
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-400 transition-all hover:bg-rose-500/20"
                >
                  <Trash2 className="size-4" />
                  Excluir
                </button>
              </div>
            </div>

            {/* Abas */}
            <div className="mt-6 flex items-center gap-2 border-b border-nect-border/60 pb-1">
              <button
                onClick={() => setQueryParams('detalhes')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'detalhes'
                    ? 'bg-nect-violet/10 text-nect-violet border border-nect-violet/30'
                    : 'text-nect-gray hover:text-nect-white'
                }`}
              >
                <FileText className="size-4" />
                Detalhes
              </button>

              <button
                onClick={() => setQueryParams('eventos')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'eventos'
                    ? 'bg-nect-violet/10 text-nect-violet border border-nect-violet/30'
                    : 'text-nect-gray hover:text-nect-white'
                }`}
              >
                <Calendar className="size-4" />
                Eventos
              </button>

              <button
                onClick={() => setQueryParams('seguidores')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'seguidores'
                    ? 'bg-nect-violet/10 text-nect-violet border border-nect-violet/30'
                    : 'text-nect-gray hover:text-nect-white'
                }`}
              >
                <Users className="size-4" />
                Seguidores
              </button>
            </div>
          </div>

          {/* Conteúdo das Abas */}
          <div className="space-y-6">
            {activeTab === 'detalhes' && (
              isEditing ? (
                <EditarComunidadeTab
                  communityId={communityId}
                  onUpdated={() => {
                    setQueryParams('detalhes', false);
                    router.refresh();
                  }}
                />
              ) : (
                <div className="rounded-2xl border border-nect-border bg-nect-card p-6 space-y-4">
                  <h2 className="text-lg font-bold text-nect-white">Sobre a Comunidade</h2>
                  <p className="text-sm text-nect-gray leading-relaxed">
                    {community?.description || 'Nenhuma descrição informada.'}
                  </p>
                  <div className="pt-4 border-t border-nect-border/60 text-xs text-nect-gray">
                    Seguidores: <strong className="text-nect-white">{community?.followersCount || 0}</strong>
                  </div>
                </div>
              )
            )}

            {activeTab === 'eventos' && (
              <EventosTab communityId={communityId} />
            )}

            {activeTab === 'seguidores' && (
              <SeguidoresTab communityId={communityId} />
            )}
          </div>
        </div>

        {/* Modal de Exclusão */}
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDeleteCommunity}
          isLoading={isDeleting}
          title="Excluir Comunidade"
          description={`Tem certeza que deseja excluir a comunidade "${community?.name}"? Esta ação não pode ser desfeita.`}
          confirmText="Sim, excluir"
          variant="danger"
        />
      </main>
    </OrganizerRoute>
  );
}