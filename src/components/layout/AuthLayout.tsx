import { ReactNode } from 'react';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen grid-cols-1 bg-[#07090e] md:grid-cols-2">
      {/* Coluna 1: Painel visual (Oculto no mobile, visível no desktop) */}
      {/* A Kalinka vai preencher essa parte depois com o "Painel de marca completo" */}
      <div className="hidden border-r border-[#1e293b] bg-[#0d111a] md:block">
        
      </div>

      {/* Coluna 2: Área do Formulário (Sempre visível, centraliza o conteúdo) */}
      <div className="flex w-full items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </main>
  );
}