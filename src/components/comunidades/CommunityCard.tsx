import Link from 'next/link'
import { ArrowRight, Users } from 'lucide-react'
import type { CommunityData } from '@/api/communities'
import { routes } from '@/lib/routes'
import { capaBackground } from '@/lib/capa'

interface CommunityCardProps {
  community: CommunityData
}

export default function CommunityCard({ community }: CommunityCardProps) {
  return (
    <Link
      href={routes.comunidades.detalhe(community.id)}
      className="group block cursor-pointer overflow-hidden rounded-2xl border border-nect-border bg-nect-card shadow-[0_18px_40px_-28px_rgba(0,0,0,1)] transition-all duration-300 hover:-translate-y-1 hover:border-nect-violet"
    >
      {/* Imagem de Capa */}
      <div
        className="relative h-40 bg-cover bg-center"
        style={{
          backgroundImage: capaBackground(community.imagemCapa),
        }}
      >
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-nect-border bg-nect-bg/70 px-3 py-1 text-xs font-semibold text-nect-lilac backdrop-blur">
          <Users className="size-3" />
          Comunidade
        </span>
      </div>

      {/* Detalhes */}
      <div className="p-5">
        <h3 className="line-clamp-2 font-heading text-lg font-bold leading-snug text-nect-white">
          {community.nome}
        </h3>
        <p className="mt-1 truncate text-sm text-nect-gray">
          por {community.organizador.name}
        </p>

        <div className="mt-4 flex items-center gap-2 text-xs text-nect-gray">
          <span className="rounded-lg border border-nect-border bg-nect-bg px-2 py-1">
            <strong className="text-nect-white">{community.seguidores}</strong>{' '}
            {community.seguidores === 1 ? 'seguidor' : 'seguidores'}
          </span>
        </div>

        {/* Preço e Botão de Ação */}
        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm font-semibold text-nect-violet">
            Ver comunidade
          </span>
          <span className="grid size-9 place-items-center rounded-full bg-nect-violet text-nect-white transition-shadow duration-300 group-hover:shadow-[0_8px_20px_-4px_rgba(108,77,246,.9)]">
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}