'use client';

import { useState, useEffect } from 'react';
import { CommunityForm, CommunityFormData } from '@/components/comunidades/CommunityForm';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';

interface EditarComunidadeTabProps {
  communityId: string;
  onUpdated?: () => void;
}

export function EditarComunidadeTab({ communityId, onUpdated }: EditarComunidadeTabProps) {
  const { addToast } = useToast();
  const [initialData, setInitialData] = useState<CommunityFormData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCommunity() {
      try {
        const token = localStorage.getItem('nectone:token');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/communities/${communityId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error('Falha ao carregar dados da comunidade');

        const data = await res.json();
        setInitialData({
          name: data.name || '',
          description: data.description || '',
          coverUrl: data.coverUrl || '',
        });
      } catch (err) {
        console.error(err);
        addToast?.({
          type: 'error',
          message: 'Não foi possível carregar os dados para edição.',
        });
      } finally {
        setLoading(false);
      }
    }

    if (communityId) {
      loadCommunity();
    }
  }, [communityId]);

  if (loading) {
    return (
      <div className="flex h-48 w-full items-center justify-center">
        <Loader2 className="size-6 animate-spin text-nect-violet" />
      </div>
    );
  }

  if (!initialData) {
    return (
      <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-center text-xs text-rose-400">
        Comunidade não encontrada ou erro no carregamento.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-nect-white">Informações da Comunidade</h2>
        <p className="text-xs text-nect-gray">
          Atualize os dados e a imagem de capa da sua comunidade.
        </p>
      </div>

      <div className="rounded-2xl border border-nect-border bg-nect-card p-6 shadow-xl">
        <CommunityForm
          isEditing={true}
          communityId={communityId}
          initialData={initialData}
          onSuccess={onUpdated}
        />
      </div>
    </div>
  );
}