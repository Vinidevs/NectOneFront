'use client';

import { CommunityFollowButton } from '@/components/comunidades/CommunityFollowButton';

export default function TestePage() {
  return (
    <div className="p-10 flex flex-col gap-6 bg-nect-bg text-nect-white min-h-screen">
      <h1 className="text-xl font-bold font-heading text-nect-violet">Teste de Estados do Botão</h1>
      
      <div className="flex items-center gap-4">
        <span className="w-48 font-medium">1. Não Seguindo:</span>
        <CommunityFollowButton communityId="c1" initialIsFollowing={false} />
      </div>

      <div className="flex items-center gap-4">
        <span className="w-48 font-medium">2. Seguindo:</span>
        <CommunityFollowButton communityId="c1" initialIsFollowing={true} />
      </div>

      <div className="flex items-center gap-4">
        <span className="w-48 font-medium">3. Dono (Oculto):</span>
        <CommunityFollowButton communityId="c1" isOwner={true} />
        <span className="text-xs text-nect-gray">(Espaço vazio)</span>
      </div>
    </div>
  );
}