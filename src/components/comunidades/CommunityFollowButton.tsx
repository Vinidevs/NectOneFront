'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus, UserCheck, UserMinus, LogIn, Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { routes } from '@/lib/routes';
// Importe o useToast do seu projeto (ex: '@/components/ui/ToastProvider' ou '@/hooks/useToast')
import { useToast } from '@/components/ui/ToastProvider';

interface CommunityFollowButtonProps {
  communityId: string;
  initialIsFollowing?: boolean;
  isOwner?: boolean;
  onFollowChange?: (newIsFollowing: boolean) => void;
  className?: string;
}

export function CommunityFollowButton({
  communityId,
  initialIsFollowing = false,
  isOwner = false,
  onFollowChange,
  className,
}: CommunityFollowButtonProps) {
  const router = useRouter();
  const { addToast } = useToast(); // Hook de toast do projeto
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    setMounted(true);
    setHasToken(!!localStorage.getItem('nectone:token'));
  }, []);

  if (isOwner) return null;

  if (!mounted) {
    return (
      <button
        type="button"
        disabled
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-xl border border-nect-border bg-nect-card px-4 py-2 text-xs font-semibold text-nect-gray opacity-50',
          className
        )}
      >
        <Loader2 className="size-4 animate-spin" />
      </button>
    );
  }

  const handleAction = async () => {
    if (!hasToken) {
      router.push(routes?.autenticacao?.login || '/login');
      return;
    }

    const token = localStorage.getItem('nectone:token');
    if (!token) {
      setHasToken(false);
      router.push(routes?.autenticacao?.login || '/login');
      return;
    }

    setLoading(true);

    try {
      const method = isFollowing ? 'DELETE' : 'POST';

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/communities/${communityId}/follow`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        throw new Error(`Falha na requisição: HTTP ${res.status}`);
      }

      const nextState = !isFollowing;
      setIsFollowing(nextState);
      onFollowChange?.(nextState);

      // Toast de Sucesso
      addToast?.({
        type: 'success',
        message: nextState ? 'Você agora está seguindo esta comunidade!' : 'Você deixou de seguir a comunidade.',
      });
    } catch (error) {
      console.error('Erro ao atualizar status de seguir:', error);
      
      // Toast de Erro
      addToast?.({
        type: 'error',
        message: 'Não foi possível atualizar o status. Tente novamente.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!hasToken) {
    return (
      <button
        type="button"
        onClick={handleAction}
        className={cn(
          'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-nect-border bg-nect-card px-4 py-2 text-xs font-semibold text-nect-white transition-all hover:border-nect-violet hover:text-nect-violet',
          className
        )}
      >
        <LogIn className="size-4" />
        Entrar para seguir
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAction}
      disabled={loading}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 disabled:opacity-50',
        isFollowing
          ? isHovered
            ? 'border border-rose-500/30 bg-rose-500/10 text-rose-400'
            : 'border border-nect-violet/40 bg-nect-violet/10 text-nect-violet'
          : 'bg-brand-gradient text-nect-white shadow-md hover:brightness-110',
        className
      )}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : isFollowing ? (
        isHovered ? (
          <>
            <UserMinus className="size-4" />
            Deixar de seguir
          </>
        ) : (
          <>
            <UserCheck className="size-4" />
            Seguindo
          </>
        )
      ) : (
        <>
          <UserPlus className="size-4" />
          Seguir
        </>
      )}
    </button>
  );
}