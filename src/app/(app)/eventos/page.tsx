'use client';

import { useState, useMemo } from 'react';
import EventCard, { EventData } from '@/components/ui/EventCard'; 

const mockEvents: EventData[] = [
  { id: '1', titulo: 'Festival Aurora', categoria: 'Shows', local: 'São Paulo, SP', dataHora: '2026-10-12T18:00:00.000Z', precoDisplay: 'R$ 79,90' },
  { id: '2', titulo: 'Tech Summit 2026', categoria: 'Tecnologia', local: 'São Paulo, SP', dataHora: '2026-10-25T09:00:00.000Z', precoDisplay: 'R$ 350,00' },
  { id: '3', titulo: 'Feira Gastronômica', categoria: 'Gastronomia', local: 'Fortaleza, CE', dataHora: '2026-10-27T11:00:00.000Z', precoDisplay: 'Gratuito' },
  { id: '4', titulo: 'Noite de Jazz', categoria: 'Cultura', local: 'Rio de Janeiro, RJ', dataHora: '2026-10-05T20:30:00.000Z', precoDisplay: 'R$ 120,00' },
  { id: '5', titulo: 'Maratona da Cidade', categoria: 'Esportes', local: 'Fortaleza, CE', dataHora: '2026-11-10T06:00:00.000Z', precoDisplay: 'R$ 95,00' },
  { id: '6', titulo: 'Expo Design', categoria: 'Cultura', local: 'São Paulo, SP', dataHora: '2026-10-18T14:00:00.000Z', precoDisplay: 'R$ 45,00' }
];

const categorias = ['Todos', 'Shows', 'Esportes', 'Cultura', 'Tecnologia', 'Gastronomia'];

export default function EventListingPage() {
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todos');
  const [localFiltro, setLocalFiltro] = useState('');
  const [dataFiltro, setDataFiltro] = useState('');

  // Filtragem combinada (Busca, Categoria, Local e Data)
  const eventosFiltrados = useMemo(() => {
    return mockEvents.filter(evento => {
      const matchBusca = evento.titulo.toLowerCase().includes(busca.toLowerCase()) || 
                         evento.categoria.toLowerCase().includes(busca.toLowerCase());
      
      const matchCategoria = categoriaAtiva === 'Todos' || evento.categoria === categoriaAtiva;
      const matchLocal = localFiltro === '' || evento.local === localFiltro;

      return matchBusca && matchCategoria && matchLocal;
    });
  }, [busca, categoriaAtiva, localFiltro]);

  const limparFiltros = () => {
    setBusca('');
    setCategoriaAtiva('Todos');
    setLocalFiltro('');
    setDataFiltro('');
  };

  return (
    <main className="min-h-screen bg-[#111014] text-[#FAFAFC] font-sans">
      <div className="max-w-6xl mx-auto px-5 pb-20 pt-10 md:pt-14">
        
        {/* Hero Section + Filtros */}
        <section>
          <h1 className="font-extrabold text-3xl md:text-5xl leading-tight font-display">
            Conecte-se ao<br/>
            <span className="text-[#6C4DF6]">que acontece</span> <span className="text-[#FF6B5E]">agora.</span>
          </h1>
          <p className="mt-3 text-[#77747F] max-w-lg">
            Descubra shows, feiras e encontros perto de você.
          </p>

          {/* Container da Barra de Pesquisa e Filtros */}
          <div className="mt-7 rounded-[20px] border border-[#2A2833] bg-[#17161D]/70 p-3 md:p-4 shadow-[0_20px_60px_-30px_rgba(0,0,0,.9)]">
            <div className="flex flex-col md:flex-row gap-3">
              
              {/* Input de Busca Textual */}
              <div className="flex-1 flex items-center gap-2 rounded-2xl bg-[#111014] border border-[#2A2833] px-4 py-3 focus-within:border-[#6C4DF6] transition">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#77747F" strokeWidth="2">
                  <circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>
                </svg>
                <input 
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar eventos, artistas, empresas..." 
                  className="bg-transparent outline-none w-full text-sm text-[#FAFAFC] placeholder:text-[#77747F]"
                />
              </div>

              {/* Filtro de Local */}
              <select 
                value={localFiltro}
                onChange={(e) => setLocalFiltro(e.target.value)}
                className="rounded-2xl bg-[#111014] border border-[#2A2833] px-4 py-3 text-sm text-[#FAFAFC] outline-none focus:border-[#6C4DF6]"
              >
                <option value="">Todos os locais</option>
                <option value="São Paulo, SP">São Paulo, SP</option>
                <option value="Rio de Janeiro, RJ">Rio de Janeiro, RJ</option>
                <option value="Fortaleza, CE">Fortaleza, CE</option>
              </select>

              {/* Filtro de Data */}
              <select 
                value={dataFiltro}
                onChange={(e) => setDataFiltro(e.target.value)}
                className="rounded-2xl bg-[#111014] border border-[#2A2833] px-4 py-3 text-sm text-[#FAFAFC] outline-none focus:border-[#6C4DF6]"
              >
                <option value="">Qualquer data</option>
                <option value="7">Próximos 7 dias</option>
                <option value="30">Próximos 30 dias</option>
              </select>

            </div>

            {/* Chips de Categoria */}
            <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
              {categorias.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoriaAtiva(cat)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm border transition-all ${
                    categoriaAtiva === cat
                      ? 'bg-[#6C4DF6] border-[#6C4DF6] text-[#FAFAFC] font-semibold'
                      : 'border-[#2A2833] text-[#77747F] hover:text-[#FAFAFC]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Listagem de Resultados */}
        <section className="mt-10">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-extrabold text-xl font-display">Em alta na sua região</h2>
            <span className="text-sm text-[#77747F]">
              {eventosFiltrados.length} evento{eventosFiltrados.length !== 1 ? 's' : ''}
            </span>
          </div>

          {eventosFiltrados.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {eventosFiltrados.map((evento) => (
                <EventCard key={evento.id} evento={evento} />
              ))}
            </div>
          ) : (
            /* Estado Vazio (Empty State) */
            <div className="text-center py-20">
              <div className="mx-auto w-14 h-14 rounded-2xl border border-[#2A2833] grid place-items-center text-[#77747F]">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>
                </svg>
              </div>
              <p className="mt-4 font-extrabold text-lg font-display">Nenhum evento encontrado</p>
              <p className="text-[#77747F] text-sm mt-1">Tente ajustar a busca ou limpar os filtros.</p>
              <button 
                onClick={limparFiltros}
                className="mt-5 rounded-full border border-[#6C4DF6] text-[#B8A8FF] px-5 py-2 text-sm font-semibold hover:bg-[#6C4DF6] hover:text-[#FAFAFC] transition-colors"
              >
                Limpar filtros
              </button>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}