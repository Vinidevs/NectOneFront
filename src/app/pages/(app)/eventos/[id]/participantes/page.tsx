'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface Participante {
  id: string;
  nome: string;
  email: string;
  dataInscricao: string;
  status: 'CONFIRMADO' | 'PENDENTE';
}

interface EventoDetalhes {
  id: string;
  titulo: string;
  capacidadeMaxima: number | null;
}

const mockParticipantes: Participante[] = [
  { id: 'p1', nome: 'Ana Clara Silva', email: 'ana.clara@email.com', dataInscricao: '2026-10-15T10:30:00.000Z', status: 'CONFIRMADO' },
  { id: 'p2', nome: 'Carlos Eduardo Santos', email: 'carlos.edu@email.com', dataInscricao: '2026-10-16T14:15:00.000Z', status: 'CONFIRMADO' },
  { id: 'p3', nome: 'Mariana Lima', email: 'mariana.lima@email.com', dataInscricao: '2026-10-17T09:00:00.000Z', status: 'CONFIRMADO' },
  { id: 'p4', nome: 'Lucas Oliveira', email: 'lucas.oliveira@email.com', dataInscricao: '2026-10-18T18:45:00.000Z', status: 'CONFIRMADO' },
];

export default function ParticipantesPage() {
  const params = useParams();
  const eventoId = params.id as string;

  const [participantes, setParticipantes] = useState<Participante[]>([]);
  const [evento, setEvento] = useState<EventoDetalhes | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function fetchParticipantes() {
      try {
        setTimeout(() => {
          setEvento({
            id: eventoId,
            titulo: 'Workshop de Next.js Avançado',
            capacidadeMaxima: 50
          });
          setParticipantes(mockParticipantes);
          setCarregando(false);
        }, 500);
      } catch (error) {
        console.error('Erro ao carregar participantes:', error);
        setCarregando(false);
      }
    }

    if (eventoId) {
      fetchParticipantes();
    }
  }, [eventoId]);

  const totalInscritos = participantes.length;
  const porcentagemOcupacao = evento?.capacidadeMaxima
    ? Math.round((totalInscritos / evento.capacidadeMaxima) * 100)
    : null;

  return (
    <main className="min-h-screen bg-[#111014] text-[#FAFAFC] font-sans">
      <div className="max-w-6xl mx-auto px-5 pb-20 pt-10 md:pt-14">
        
        {/* Link Voltar corrigido */}
        <Link 
          href="/pages/meus-eventos"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#77747F] hover:text-[#FAFAFC] transition mb-6"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m15 18-6-6 6-6"/>
          </svg>
          Voltar para Meus Eventos
        </Link>

        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-extrabold text-2xl md:text-4xl font-display text-[#FAFAFC]">
              Lista de Participantes
            </h1>
            <p className="mt-1 text-[#77747F] text-sm">
              {evento ? evento.titulo : 'Carregando evento...'}
            </p>
          </div>

          {/* Ocupação e Inscritos */}
          {evento && (
            <div className="bg-[#17161D] border border-[#2A2833] rounded-2xl px-5 py-3 flex items-center gap-6">
              <div>
                <span className="text-xs text-[#77747F] block">Total Inscritos</span>
                <span className="font-extrabold text-xl font-display text-[#FAFAFC]">
                  {totalInscritos}
                  {evento.capacidadeMaxima ? ` / ${evento.capacidadeMaxima}` : ''}
                </span>
              </div>

              {porcentagemOcupacao !== null && (
                <div className="text-right border-l border-[#2A2833] pl-6">
                  <span className="text-xs text-[#77747F] block">Ocupação</span>
                  <span className="font-extrabold text-xl font-display text-[#6C4DF6]">
                    {porcentagemOcupacao}%
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tabela Responsiva */}
        <section className="mt-8">
          {carregando ? (
            <div className="text-center py-20 text-[#77747F]">Carregando participantes...</div>
          ) : participantes.length > 0 ? (
            <div className="rounded-[20px] border border-[#2A2833] bg-[#17161D] overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-[#FAFAFC] min-w-[600px]">
                  <thead className="bg-[#111014]/60 text-xs text-[#77747F] uppercase tracking-wider border-b border-[#2A2833]">
                    <tr>
                      <th className="px-6 py-4">Participante</th>
                      <th className="px-6 py-4">E-mail</th>
                      <th className="px-6 py-4">Data de Inscrição</th>
                      <th className="px-6 py-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A2833]">
                    {participantes.map((p) => (
                      <tr key={p.id} className="hover:bg-[#2A2833]/30 transition-colors">
                        <td className="px-6 py-4 font-semibold text-[#FAFAFC]">
                          {p.nome}
                        </td>
                        <td className="px-6 py-4 text-[#77747F]">
                          {p.email}
                        </td>
                        <td className="px-6 py-4 text-[#77747F]">
                          {new Date(p.dataInscricao).toLocaleDateString('pt-BR')} às {new Date(p.dataInscricao).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#6C4DF6]/10 text-[#B8A8FF] border border-[#6C4DF6]/20">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 rounded-[20px] border border-[#2A2833] bg-[#17161D]">
              <div className="mx-auto w-12 h-12 rounded-2xl border border-[#2A2833] grid place-items-center text-[#77747F]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <p className="mt-4 font-extrabold text-lg font-display text-[#FAFAFC]">Nenhum inscrito até o momento</p>
              <p className="text-[#77747F] text-sm mt-1">
                Assim que os participantes se inscreverem, eles aparecerão aqui nesta lista.
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}