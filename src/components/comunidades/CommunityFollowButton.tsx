'use client'

import { useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { Check, Loader2, LogIn, UserMinus, UserPlus } from 'lucide-react'
import { followCommunity, unfollowCommunity } from '@/api/communities'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/ToastProvider'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils'

interface CommunityFollowButtonProps {
  communityId: string
  communityName: string
  organizadorId: string
  isFollowing: boolean
  /** Novo estado e a variação do contador, para a página atualizar sem recarregar. */
  onChange: (isFollowing: boolean, deltaSeguidores: number) => void
  className?: string
}

const base =
  'inline-flex min-w-40 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200'

/**
 * Seguir / deixar de seguir, no mesmo modelo do EventRegistrationButton: o
 * estado inicial vem do `isFollowing` da API. Estados: visitante (leva ao
 * login), dono (sem botão), seguindo e não seguindo.
 */
export function CommunityFollowButton({
  communityId,
  communityName,
  organizadorId,
  isFollowing,
  onChange,
  className,
}: CommunityFollowButtonProps) {
  const { user, status } = useAuth()
  const { addToast } = useToast()
  const [enviando, setEnviando] = useState(false)

  if (status === 'loading') {
    return (
      <span className={cn(base, 'border border-nect-border bg-white/5 text-nect-gray', className)}>
        <Loader2 className="size-4 animate-spin" />
      </span>
    )
  }

  if (!user) {
    return (
      <Link
        href={routes.autenticacao.login}
        className={cn(
          base,
          'cursor-pointer bg-brand-gradient text-nect-white shadow-lg shadow-nect-violet/20 hover:-translate-y-px',
          className,
        )}
      >
        <LogIn className="size-4" />
        Entrar para seguir
      </Link>
    )
  }

  if (user.id === organizadorId) return null

  async function alternar() {
    setEnviando(true)
    try {
      if (isFollowing) {
        await unfollowCommunity(communityId)
        onChange(false, -1)
        addToast({ type: 'success', title: 'Você deixou de seguir', description: communityName })
      } else {
        await followCommunity(communityId)
        onChange(true, 1)
        addToast({
          type: 'success',
          title: 'Agora você segue esta comunidade',
          description: `Os próximos eventos de ${communityName} vão aparecer para você.`,
        })
      }
    } catch (error) {
      const resposta = axios.isAxiosError(error) ? error.response : undefined
      // 409 (já segue) e 404 (já não segue) dizem o estado real: sincroniza o botão.
      if (resposta?.status === 409) onChange(true, 0)
      if (resposta?.status === 404) onChange(false, 0)
      addToast({
        type: 'error',
        title: isFollowing ? 'Não foi possível deixar de seguir' : 'Não foi possível seguir',
        description: resposta ? 'Tente novamente em instantes.' : 'Sem conexão com o servidor. Tente novamente.',
      })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <button
      type="button"
      onClick={alternar}
      disabled={enviando}
      aria-pressed={isFollowing}
      className={cn(
        base,
        'group cursor-pointer disabled:cursor-not-allowed disabled:opacity-70',
        isFollowing
          ? 'border border-nect-violet/40 bg-nect-violet/10 text-nect-lilac hover:border-nect-coral/40 hover:bg-nect-coral/10 hover:text-nect-coral'
          : 'bg-brand-gradient text-nect-white shadow-lg shadow-nect-violet/20 hover:-translate-y-px active:translate-y-0',
        className,
      )}
    >
      {enviando ? (
        <Loader2 className="size-4 animate-spin" />
      ) : isFollowing ? (
        <>
          <Check className="size-4 group-hover:hidden" />
          <UserMinus className="hidden size-4 group-hover:block" />
          <span className="group-hover:hidden">Seguindo</span>
          <span className="hidden group-hover:inline">Deixar de seguir</span>
        </>
      ) : (
        <>
          <UserPlus className="size-4" />
          Seguir
        </>
      )}
    </button>
  )
}
