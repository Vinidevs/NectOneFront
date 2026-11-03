'use client';

import { OrganizerRoute } from '@/components/auth/OrganizerRoute'; // Ajuste o caminho se a sua OrganizerRoute estiver em @/components/routes/OrganizerRoute
import { CommunityForm } from '@/components/comunidades/CommunityForm';

export default function CriarComunidadePage() {
  return (
    <OrganizerRoute>
      <main className="min-h-screen bg-nect-background px-4 py-8 md:px-8">
        <div className="mx-auto max-w-2xl space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-nect-white">Criar Nova Comunidade</h1>
            <p className="text-sm text-nect-gray mt-1">
              Preencha os dados abaixo para publicar uma nova comunidade na plataforma.
            </p>
          </div>

          <div className="rounded-2xl border border-nect-border bg-nect-card p-6 shadow-xl">
            <CommunityForm />
          </div>
        </div>
      </main>
    </OrganizerRoute>
  );
}