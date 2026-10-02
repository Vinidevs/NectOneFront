'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface MeusEventoData {
  id: string;
  titulo: string;
  categoria: string;
  local: string;
  dataHora: string;
  precoDisplay: string;
}

const mockMeusEventos: MeusEventoData[] = [
  { id: '101', titulo: 'Workshop de Next.js Avançado', categoria: 'Tecnologia', local: 'Sobral, CE', dataHora: '2026-11-15T14:00:00.000Z', precoDisplay: 'Gratuito' },
  { id: '102', titulo: 'Encontro de Comunidades Tech', categoria: 'Tecnologia', local: 'Fortaleza, CE', dataHora: '2026-11-20T19:00:00.000Z', precoDisplay: 'R$ 30,00' }
];

export default function MeusEventosPage() {
  const [eventos, setEventos] = useState<MeusEventoData[]>([]);
  const [carregando, setCarregando] = useState(true);
  
  // Estados para o Modal de Exclusão e Toast
  const [eventoParaExcluir, setEventoParaExcluir] = useState<MeusEventoData | null>(null);
  const [toastMensagem, setToastMensagem] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMeusEventos() {
      try {
        // Simulação da chamada GET /events/mine
        setTimeout(() => {
          setEventos(mockMeusEventos);
          setCarregando(false);
        }, 500);
      } catch (error) {
        console.error('Erro ao buscar meus eventos:', error);
        setCarregando(false);
      }
    }

    fetchMeusEventos();
  }, []);

  // Função para executar a exclusão (DELETE /events/:id)
  const confirmarExclusao = async () => {
    if (!eventoParaExcluir) return;

    try {
      // Quando o backend real estiver ligado, podes usar:
      // await fetch(`http://localhost:3333/events/${eventoParaExcluir.id}`, { method: 'DELETE' });

      // Atualização otimista do estado local
      setEventos(prev => prev.filter(e => e.id !== eventoParaExcluir.id));
      
      // Disparar Toast de sucesso
      setToastMensagem(`Evento "${eventoParaExcluir.titulo}" excluído com sucesso.`);
      setTimeout(() => setToastMensagem(null), 4000);
    } catch (error) {
      console.error('Erro ao excluir evento:', error);
    } finally {
      setEventoParaExcluir(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#111014] text-[#FAFAFC] font-sans relative">
      <div className="max-w-6xl mx-auto px-5 pb-20 pt-10 md:pt-14">
        
        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-extrabold text-3xl md:text-4xl font-display">
              Meus <span className="text-[#6C4DF6]">Eventos</span>
            </h1>
            <p className="mt-1 text-[#77747F] text-sm">
              Gerencie os eventos criados por você na plataforma NectOne.
            </p>
          </div>

          <Link
            href="/eventos/novo"
            className="inline-flex items-center justify-center rounded-full bg-[#6C4DF6] hover:bg-[#5b3fd1] px-6 py-3 text-sm font-semibold text-[#FAFAFC] transition-colors shadow-lg shadow-[#6C4DF6]/20"
          >
            + Criar novo evento
          </Link>
        </div>

        {/* Lista de Eventos */}
        <section className="mt-10">
          {carregando ? (
            <p className="text-[#77747F] text-center py-20">A carregar os seus eventos...</p>
          ) : eventos.length > 0 ? (
            <div className="grid gap-4">
              {eventos.map((evento) => (
                <div 
                  key={evento.id}
                  className="rounded-[20px] border border-[#2A2833] bg-[#17161D]/70 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition hover:border-[#6C4DF6]/50"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#6C4DF6]/10 text-[#B8A8FF] font-medium border border-[#6C4DF6]/20">
                        {evento.categoria}
                      </span>
                      <span className="text-xs text-[#77747F]">• {evento.local}</span>
                    </div>
                    <h3 className="font-extrabold text-lg font-display text-[#FAFAFC]">{evento.titulo}</h3>
                    <p className="text-xs text-[#77747F] mt-1">
                      Data: {new Date(evento.dataHora).toLocaleDateString('pt-BR')} às {new Date(evento.dataHora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} • {evento.precoDisplay}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-[#2A2833]">
                    <button 
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2A2833] text-[#FAFAFC] hover:bg-[#353241] transition"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => setEventoParaExcluir(evento)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#FF6B5E]/10 text-[#FF6B5E] border border-[#FF6B5E]/20 hover:bg-[#FF6B5E]/20 transition"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-[#77747F]">
              <p className="text-lg font-extrabold text-[#FAFAFC]">Ainda não criou nenhum evento</p>
              <p className="text-sm mt-1">Crie o seu primeiro evento para começar a gerenciar na plataforma.</p>
            </div>
          )}
        </section>

      </div>

      {/* Modal de Confirmação de Exclusão (Real, sem confirm nativo) */}
      {eventoParaExcluir && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-[24px] border border-[#2A2833] bg-[#17161D] p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-extrabold font-display text-[#FAFAFC]">Excluir Evento</h3>
            <p className="mt-2 text-sm text-[#77747F]">
              Tem certeza que deseja excluir o evento <strong className="text-[#FAFAFC]">{eventoParaExcluir.titulo}</strong>? Esta ação não pode ser desfeita.
            </p>
            
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setEventoParaExcluir(null)}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#77747F] hover:text-[#FAFAFC] transition"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarExclusao}
                className="rounded-full bg-[#FF6B5E] hover:bg-[#e0594d] px-5 py-2.5 text-sm font-semibold text-[#FAFAFC] shadow-lg shadow-[#FF6B5E]/20 transition"
              >
                Sim, excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast de Feedback */}
      {toastMensagem && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl border border-[#2A2833] bg-[#17161D] px-5 py-4 shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300">
          <div className="w-2 h-2 rounded-full bg-[#6C4DF6]"></div>
          <p className="text-sm text-[#FAFAFC]">{toastMensagem}</p>
        </div>
      )}
    </main>
  );
}