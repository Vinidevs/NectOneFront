import Link from 'next/link'
import { ArrowUpRight, Check, UsersRound } from 'lucide-react'
import type { CommunityData } from '@/api/communities'
import { capaBackground } from '@/lib/capa'
import { iniciais, plural } from '@/lib/formatters'

interface CommunityCardProps {
  community: CommunityData
  /** Para onde o card leva: a página pública ou, na gestão, a página do dono. */
  href: string
}

/**
 * Card de comunidade usado na listagem, em "Seguindo" e em "Minhas comunidades".
 * Ocupa a altura toda da célula do grid para os cards de uma linha ficarem
 * alinhados mesmo com descrições de tamanhos diferentes.
 */
export default function CommunityCard({ community, href }: CommunityCardProps) {
  return (
    <Link
      href={href}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-nect-border bg-nect-card shadow-[0_18px_40px_-28px_rgba(0,0,0,1)] transition-all duration-300 hover:-translate-y-1 hover:border-nect-violet/60 hover:shadow-[0_24px_50px_-28px_rgba(108,77,246,.55)]"
    >
      <div
        className="relative aspect-[3/1] shrink-0 bg-cover bg-center"
        style={{ backgroundImage: capaBackground(community.imagem) }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-nect-card via-nect-card/10 to-transparent" />
        {community.isFollowing && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-nect-violet/40 bg-nect-bg/75 px-2.5 py-1 text-[11px] font-semibold text-nect-lilac backdrop-blur">
            <Check className="size-3" />
            Seguindo
          </span>
        )}
      </div>

      <div className="-mt-8 flex flex-1 flex-col px-5 pb-5">
        <span className="relative grid size-14 place-items-center rounded-2xl border-4 border-nect-card bg-brand-gradient font-heading text-base font-bold text-nect-white shadow-lg">
          {iniciais(community.nome)}
        </span>

        <h3 className="mt-3 line-clamp-2 font-heading text-lg font-bold leading-snug text-nect-white">
          {community.nome}
        </h3>
        {community.organizador && (
          <p className="mt-0.5 truncate text-xs text-nect-gray">por {community.organizador.name}</p>
        )}

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-nect-gray">{community.descricao}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="inline-flex items-center gap-1.5 text-xs text-nect-gray">
            <UsersRound className="size-3.5 text-nect-violet" />
            <strong className="font-semibold text-nect-white">
              {plural(community.seguidores, 'seguidor', 'seguidores')}
            </strong>
          </span>
          <span className="grid size-8 place-items-center rounded-full border border-nect-border text-nect-gray transition-all duration-300 group-hover:border-nect-violet group-hover:bg-nect-violet group-hover:text-nect-white">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function CommunityCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-nect-border bg-nect-card">
      <div className="aspect-[3/1] bg-white/5" />
      <div className="-mt-8 space-y-3 px-5 pb-5">
        <div className="size-14 rounded-2xl border-4 border-nect-card bg-white/10" />
        <div className="h-4 w-3/4 rounded bg-white/5" />
        <div className="h-3 w-full rounded bg-white/5" />
        <div className="h-3 w-2/3 rounded bg-white/5" />
      </div>
    </div>
  )
}
