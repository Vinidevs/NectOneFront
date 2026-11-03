'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useToast } from '@/components/ui/ToastProvider';
import { getCapaFallback } from '@/lib/capa';

export interface CommunityFormData {
  name: string;
  description: string;
  coverUrl: string;
}

export interface BackendIssue {
  field?: string;
  path?: (string | number)[];
  message: string;
}

interface CommunityFormProps {
  initialData?: Partial<CommunityFormData>;
  communityId?: string;
  isEditing?: boolean;
  onSuccess?: () => void;
}

export function CommunityForm({
  initialData,
  communityId,
  isEditing = false,
  onSuccess,
}: CommunityFormProps) {
  const router = useRouter();
  const { addToast } = useToast();

  const [formData, setFormData] = useState<CommunityFormData>({
    name: initialData?.name || '',
    description: initialData?.description || '',
    coverUrl: initialData?.coverUrl || '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Mapeia erros do schema local
  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'O nome da comunidade é obrigatório.';
    } else if (formData.name.length < 3) {
      errors.name = 'O nome deve ter pelo menos 3 caracteres.';
    }

    if (!formData.description.trim()) {
      errors.description = 'A descrição é obrigatória.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    if (!validate()) return;

    setLoading(true);

    try {
      const token = localStorage.getItem('nectone:token');
      const url = isEditing
        ? `${process.env.NEXT_PUBLIC_API_URL || ''}/communities/${communityId}`
        : `${process.env.NEXT_PUBLIC_API_URL || ''}/communities`;

      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        // Mapeamento dos erros retornados em 'issues' pelo backend (padrão Zod/EventForm)
        if (data.issues && Array.isArray(data.issues)) {
          const apiErrors: Record<string, string> = {};
          data.issues.forEach((issue: BackendIssue) => {
            const fieldName = issue.field || issue.path?.[0];
            if (fieldName) {
              apiErrors[String(fieldName)] = issue.message;
            }
          });
          setFieldErrors(apiErrors);
        } else if (data.message) {
          addToast({
            type: 'error',
            title: typeof data.message === 'string' ? data.message : 'Erro ao salvar comunidade.',
          });
        } else {
          throw new Error('Erro ao salvar comunidade.');
        }
        return;
      }

      addToast({
        type: 'success',
        title: isEditing
          ? 'Comunidade atualizada com sucesso!'
          : 'Comunidade criada com sucesso!',
      });

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/comunidades/${data.id || communityId || ''}`);
      }
    } catch (err) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Ocorreu um erro ao processar o formulário. Tente novamente.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Fallback de gradiente para prévia de imagem
  const fallbackBackground =
    getCapaFallback?.() || 'linear-gradient(to right, #9333ea, #4f46e5)';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Prévia da Imagem de Capa */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-nect-white uppercase tracking-wider">
          Capa da Comunidade
        </label>
        <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-nect-border bg-nect-card">
          {formData.coverUrl && !imgError ? (
            <img
              src={formData.coverUrl}
              alt="Prévia da Capa"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-opacity duration-300"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center text-white"
              style={{ backgroundImage: fallbackBackground }}
            >
              <ImageIcon className="size-8 opacity-60 mb-1" />
              <span className="text-xs font-medium opacity-80">
                {formData.coverUrl && imgError ? 'URL de imagem inválida (usando gradiente)' : 'Prévia da Capa (Gradiente Padrão)'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* URL da Imagem de Capa */}
      <div className="space-y-1">
        <label htmlFor="coverUrl" className="block text-xs font-semibold text-nect-white">
          URL da Imagem de Capa
        </label>
        <input
          id="coverUrl"
          type="url"
          placeholder="https://exemplo.com/imagem.jpg"
          value={formData.coverUrl}
          onChange={(e) => {
            setFormData({ ...formData, coverUrl: e.target.value });
            setImgError(false);
          }}
          className={cn(
            'w-full rounded-xl border bg-nect-card px-4 py-2.5 text-sm text-nect-white placeholder-nect-gray transition-colors focus:outline-none focus:ring-2 focus:ring-nect-violet/50',
            fieldErrors.coverUrl ? 'border-rose-500' : 'border-nect-border'
          )}
        />
        {fieldErrors.coverUrl && (
          <p className="flex items-center gap-1 text-xs text-rose-400 mt-1">
            <AlertCircle className="size-3" /> {fieldErrors.coverUrl}
          </p>
        )}
      </div>

      {/* Nome da Comunidade */}
      <div className="space-y-1">
        <label htmlFor="name" className="block text-xs font-semibold text-nect-white">
          Nome da Comunidade *
        </label>
        <input
          id="name"
          type="text"
          placeholder="Ex: Engenharia de Software UFC"
          value={formData.name}
          onChange={(e) => {
            setFormData({ ...formData, name: e.target.value });
            if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: '' });
          }}
          className={cn(
            'w-full rounded-xl border bg-nect-card px-4 py-2.5 text-sm text-nect-white placeholder-nect-gray transition-colors focus:outline-none focus:ring-2 focus:ring-nect-violet/50',
            fieldErrors.name ? 'border-rose-500' : 'border-nect-border'
          )}
        />
        {fieldErrors.name && (
          <p className="flex items-center gap-1 text-xs text-rose-400 mt-1">
            <AlertCircle className="size-3" /> {fieldErrors.name}
          </p>
        )}
      </div>

      {/* Descrição */}
      <div className="space-y-1">
        <label htmlFor="description" className="block text-xs font-semibold text-nect-white">
          Descrição *
        </label>
        <textarea
          id="description"
          rows={4}
          placeholder="Descreva o propósito da comunidade..."
          value={formData.description}
          onChange={(e) => {
            setFormData({ ...formData, description: e.target.value });
            if (fieldErrors.description) setFieldErrors({ ...fieldErrors, description: '' });
          }}
          className={cn(
            'w-full rounded-xl border bg-nect-card px-4 py-2.5 text-sm text-nect-white placeholder-nect-gray transition-colors focus:outline-none focus:ring-2 focus:ring-nect-violet/50',
            fieldErrors.description ? 'border-rose-500' : 'border-nect-border'
          )}
        />
        {fieldErrors.description && (
          <p className="flex items-center gap-1 text-xs text-rose-400 mt-1">
            <AlertCircle className="size-3" /> {fieldErrors.description}
          </p>
        )}
      </div>

      {/* Botão de Envio */}
      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-3 text-sm font-semibold text-nect-white shadow-md transition-all hover:brightness-110 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : isEditing ? (
          'Salvar Alterações'
        ) : (
          'Criar Comunidade'
        )}
      </button>
    </form>
  );
}