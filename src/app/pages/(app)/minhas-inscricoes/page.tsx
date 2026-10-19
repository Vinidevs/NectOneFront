'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Ticket, Compass, ArrowRight } from 'lucide-react';
import { routes } from '@/lib/routes';

interface InscricaoData {
  id: string;
  eventoId: string;
  titulo: string;
  categoria: string;
  local: string;
  dataHora: string;
  precoDisplay: string;
  status: 'CONFIRMADO' | 'PENDENTE' | 'CANCELADO';
  imagemUrl?: string;
}

const mockInscricoes: InscricaoData[] = [
  {
    id: 'insc-1',
    eventoId: '101',
    titulo: 'Workshop de Next.js Avançado',
    categoria: 'Tecnologia',
    local: 'Sobral, CE',
    dataHora: '2026-11-15T14:00:00.000Z',
    precoDisplay: 'Gratuito',
    status: 'CONFIRMADO'
  },
  {
    id: 'insc-2',
    eventoId: '102',
    titulo: 'Encontro de Comunidades Tech',
    categoria: 'Tecnologia',
    local: 'Fortaleza, CE',
    dataHora: '2026-11-20T19:00:00.000Z',
    precoDisplay: 'R$ 30,00',
    status: 'CONFIRMADO'
  },
  {
    id: 'insc-3',
    eventoId: '99',
    titulo: 'Imersão Front-End Passada',
    categoria: 'Desenvolvimento',
    local: 'Online',
    dataHora: '2024-05-10T10:00:00.000Z',
    precoDisplay: 'Gratuito',
    status: 'CONFIRMADO'
  }
];

export default function MinhasInscricoesPage() {
  const [inscricoes, setInscricoes] = useState<InscricaoData[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState<'futuros' | 'realizados'>('futuros');

  useEffect(() => {
    async function fetchInscricoes() {
      try {
        // Simulando requisição ao endpoint GET /users/me/registrations
        setTimeout(() => {
          setInscricoes(mockInscricoes);
          setCarregando(false);
        }, 500);
      } catch (error) {
        console.error('Erro ao carregar inscrições:', error);
        setCarregando(false);
      }
    }

    fetchInscricoes();
  }, []);

  // Lógica para separar eventos futuros de realizados com base na data atual
  const agora = new Date();
  const eventosFuturos = inscricoes.filter((item) => new Date(item.dataHora) >= agora);
  const eventosRealizados = inscricoes.filter((item) => new Date(item.dataHora) < agora);

  const listaExibida = abaAtiva === 'futuros' ? eventosFuturos : eventosRealizados;

  return (
    <main className="min-h-screen bg-nect-bg text-nect-white font-sans">
      <div className="max-w-6xl mx-auto px-5 pb-20 pt-10 md:pt-14">
        
        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-extrabold text-3xl md:text-4xl font-heading">
              Minhas <span className="text-nect-violet">Inscrições</span>
            </h1>
            <p className="mt-1 text-nect-gray text-sm">
              Acompanhe os eventos em que você está inscrito e gerencie os seus bilhetes.
            </p>
          </div>
        </div>

        {/* Abas de Navegação (Futuros / Realizados) */}
        {!carregando && inscricoes.length > 0 && (
          <div className="flex items-center gap-2 mt-8 border-b border-nect-border pb-4">
            <button
              onClick={() => setAbaAtiva('futuros')}
              className={`px-5 py-2 rounded-xl text-xs font-semibold transition-all ${
                abaAtiva === 'futuros'
                  ? 'bg-nect-violet/20 text-nect-violet border border-nect-violet/30'
                  : 'bg-nect-card text-nect-gray hover:text-nect-white border border-nect-border'
              }`}
            >
              Eventos Futuros ({eventosFuturos.length})
            </button>
            <button
              onClick={() => setAbaAtiva('realizados')}
              className={`px-5 py-2 rounded-xl text-xs font-semibold transition-all ${
                abaAtiva === 'realizados'
                  ? 'bg-nect-violet/20 text-nect-violet border border-nect-violet/30'
                  : 'bg-nect-card text-nect-gray hover:text-nect-white border border-nect-border'
              }`}
            >
              Realizados ({eventosRealizados.length})
            </button>
          </div>
        )}

        {/* Conteúdo da Lista */}
        <section className="mt-8">
          {carregando ? (
            <div className="grid gap-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-32 rounded-[20px] bg-nect-card/50 border border-nect-border animate-pulse" />
              ))}
            </div>
          ) : inscricoes.length === 0 ? (
            /* Estado Vazio Absoluto (Nenhuma inscrição) */
            <div className="text-center py-20 rounded-[24px] border border-nect-border bg-nect-card/60 p-8">
              <div className="mx-auto w-14 h-14 rounded-2xl border border-nect-border bg-nect-bg flex items-center justify-center text-nect-violet mb-4">
                <Ticket className="size-6" />
              </div>
              <h3 className="font-extrabold text-lg font-heading text-nect-white">Ainda não tem inscrições</h3>
              <p className="text-nect-gray text-sm mt-1 max-w-md mx-auto">
                Explore os eventos disponíveis na plataforma e garanta o seu lugar na próxima experiência.
              </p>
              <Link
                href={routes.eventos.lista}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 hover:opacity-90 transition"
              >
                Explorar Eventos
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : listaExibida.length === 0 ? (
            /* Estado Vazio da Aba (Ex: Sem eventos futuros) */
            <div className="text-center py-16 text-nect-gray">
              <p>Nenhum evento encontrado nesta categoria.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {listaExibida.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[20px] border border-nect-border bg-nect-card/70 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition hover:border-nect-violet/50"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-nect-violet/10 text-nect-lilac font-medium border border-nect-violet/20">
                        {item.categoria}
                      </span>
                      <span className="text-xs text-nect-gray">• {item.local}</span>
                      <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 font-semibold">
                        {item.status}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-lg font-heading text-nect-white">{item.titulo}</h3>
                    <p className="text-xs text-nect-gray mt-1 flex items-center gap-1.5">
                      <Calendar className="size-3.5 text-nect-violet" />
                      Data: {new Date(item.dataHora).toLocaleDateString('pt-BR')} às {new Date(item.dataHora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} • {item.precoDisplay}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-nect-border">
                    <Link
                      href={routes.eventos.detalhe(item.eventoId)}
                      className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-nect-violet/15 text-nect-lilac border border-nect-violet/30 hover:bg-nect-violet/25 transition"
                    >
                      Ver Detalhes do Evento
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}