'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search } from 'lucide-react'
import EventCard from '@/components/ui/EventCard'
import { listEventLocations, listEvents, type EventData } from '@/api/events'
import { useToast } from '@/components/ui/ToastProvider'

const categorias = ['Todos', 'Shows', 'Esportes', 'Cultura', 'Tecnologia', 'Gastronomia']
const PAGE_SIZE = 9

function toISODate(date: Date) {
  return date.toISOString().slice(0, 10)
}

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-nect-border bg-nect-card">
      <div className="aspect-[2/1] bg-white/5" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-3/4 rounded bg-white/5" />
        <div className="h-3 w-1/2 rounded bg-white/5" />
        <div className="h-3 w-1/3 rounded bg-white/5" />
      </div>
    </div>
  )
}

export default function EventListingPage() {
  const { addToast } = useToast()

  const [busca, setBusca] = useState('')
  const [buscaDebounced, setBuscaDebounced] = useState('')
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todos')
  const [localFiltro, setLocalFiltro] = useState('')
  // proximos (padrão) | 7 | 30 | realizados | todos
  const [dataFiltro, setDataFiltro] = useState('proximos')
  const [locais, setLocais] = useState<string[]>([])
  const [total, setTotal] = useState(0)

  const [eventos, setEventos] = useState<EventData[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [carregando, setCarregando] = useState(true)
  const [carregandoMais, setCarregandoMais] = useState(false)

  // Cidades vêm dos eventos publicados, então o filtro nunca oferece um local vazio.
  useEffect(() => {
    listEventLocations()
      .then(({ data }) => setLocais(data))
      .catch(() => setLocais([]))
  }, [])

  // Debounce da busca textual para não disparar uma requisição por tecla
  useEffect(() => {
    const timer = setTimeout(() => setBuscaDebounced(busca), 400)
    return () => clearTimeout(timer)
  }, [busca])

  const buscarEventos = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) {
        setCarregandoMais(true)
      } else {
        setCarregando(true)
      }

      let dataInicio: string | undefined
      let dataFim: string | undefined

      if (dataFiltro === '7' || dataFiltro === '30') {
        const hoje = new Date()
        const fim = new Date(hoje)
        fim.setDate(fim.getDate() + Number(dataFiltro))
        dataInicio = toISODate(hoje)
        dataFim = toISODate(fim)
      }

      try {
        const { data } = await listEvents({
          page: targetPage,
          pageSize: PAGE_SIZE,
          search: buscaDebounced || undefined,
          categoria: categoriaAtiva !== 'Todos' ? categoriaAtiva : undefined,
          local: localFiltro || undefined,
          dataInicio,
          dataFim,
          // Por padrão só o que ainda vai acontecer; "Já realizados" inverte.
          periodo: dataFiltro === 'realizados' ? 'passados' : dataFiltro === 'todos' ? undefined : 'futuros',
        })

        setEventos((prev) => (append ? [...prev, ...data.data] : data.data))
        setPage(data.page)
        setTotalPages(data.totalPages)
        setTotal(data.total)
      } catch {
        addToast({
          type: 'error',
          title: 'Erro ao carregar eventos',
          description: 'Não foi possível buscar os eventos. Tente novamente.',
        })
      } finally {
        setCarregando(false)
        setCarregandoMais(false)
      }
    },
    [buscaDebounced, categoriaAtiva, localFiltro, dataFiltro, addToast],
  )

  // Refaz a busca do zero sempre que algum filtro muda
  useEffect(() => {
    buscarEventos(1, false)
  }, [buscarEventos])

  const carregarMais = () => {
    if (carregandoMais || page >= totalPages) return
    buscarEventos(page + 1, true)
  }

  const limparFiltros = () => {
    setBusca('')
    setCategoriaAtiva('Todos')
    setLocalFiltro('')
    setDataFiltro('proximos')
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:pt-14">
      {/* Hero Section + Filtros */}
      <section>
        <h1 className="font-heading text-3xl font-extrabold leading-tight md:text-5xl">
          Conecte-se ao
          <br />
          <span className="text-nect-violet">que acontece</span>{' '}
          <span className="text-nect-coral">agora.</span>
        </h1>
        <p className="mt-3 max-w-lg text-nect-gray">
          Descubra shows, feiras e encontros perto de você.
        </p>

        {/* Container da Barra de Pesquisa e Filtros */}
        <div className="mt-7 rounded-[20px] border border-nect-border bg-nect-card/70 p-3 shadow-[0_20px_60px_-30px_rgba(0,0,0,.9)] md:p-4">
          <div className="flex flex-col gap-3 md:flex-row">
            {/* Input de Busca Textual (resolvida pelo backend via param search) */}
            <div className="flex flex-1 items-center gap-2 rounded-2xl border border-nect-border bg-nect-bg px-4 py-3 transition focus-within:border-nect-violet">
              <Search className="size-[18px] text-nect-gray" strokeWidth={2} />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar eventos, artistas, empresas..."
                className="w-full min-w-0 bg-transparent text-sm text-nect-white outline-none placeholder:text-nect-gray"
              />
            </div>

            {/* Local e data lado a lado no celular, para o filtro não ocupar a tela inteira */}
            <div className="grid grid-cols-2 gap-3 md:flex">
              {/* Filtro de Local */}
              <select
                value={localFiltro}
                onChange={(e) => setLocalFiltro(e.target.value)}
                className="min-w-0 cursor-pointer rounded-2xl border border-nect-border bg-nect-bg px-3 py-3 text-sm text-nect-white outline-none focus:border-nect-violet md:px-4"
              >
                <option value="">Todos os locais</option>
                {locais.map((local) => (
                  <option key={local} value={local}>
                    {local}
                  </option>
                ))}
              </select>

              {/* Filtro de Data */}
              <select
                value={dataFiltro}
                onChange={(e) => setDataFiltro(e.target.value)}
                className="min-w-0 cursor-pointer rounded-2xl border border-nect-border bg-nect-bg px-3 py-3 text-sm text-nect-white outline-none focus:border-nect-violet md:px-4"
              >
                <option value="proximos">Próximos eventos</option>
                <option value="7">Próximos 7 dias</option>
                <option value="30">Próximos 30 dias</option>
                <option value="realizados">Já realizados</option>
                <option value="todos">Qualquer data</option>
              </select>
            </div>
          </div>

          {/* Chips de Categoria */}
          <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoriaAtiva(cat)}
                className={`cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-all duration-200 ${
                  categoriaAtiva === cat
                    ? 'border-nect-violet bg-nect-violet font-semibold text-nect-white'
                    : 'border-nect-border text-nect-gray hover:text-nect-white'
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
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-heading text-xl font-extrabold">
            {dataFiltro === 'realizados' ? 'Eventos que já aconteceram' : 'Próximos eventos'}
          </h2>
          {!carregando && (
            <span className="text-sm text-nect-gray">
              {total} evento{total !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {carregando ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : eventos.length > 0 ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {eventos.map((evento, index) => (
                <div
                  key={evento.id}
                  className="motion-safe:fill-mode-both motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-500"
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <EventCard evento={evento} apagado={dataFiltro === 'realizados'} />
                </div>
              ))}
            </div>

            {page < totalPages && (
              <div className="mt-8 flex justify-center">
                <button
                  onClick={carregarMais}
                  disabled={carregandoMais}
                  className="cursor-pointer rounded-full border border-nect-border px-6 py-2.5 text-sm font-semibold text-nect-white transition-colors duration-200 hover:border-nect-violet disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {carregandoMais ? 'Carregando...' : 'Carregar mais eventos'}
                </button>
              </div>
            )}
          </>
        ) : (
          /* Estado Vazio (Empty State) */
          <div className="py-20 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-nect-border text-nect-gray">
              <Search className="size-[22px]" strokeWidth={1.8} />
            </div>
            <p className="mt-4 font-heading text-lg font-extrabold">Nenhum evento encontrado</p>
            <p className="mt-1 text-sm text-nect-gray">
              Tente ajustar a busca ou limpar os filtros.
            </p>
            <button
              onClick={limparFiltros}
              className="mt-5 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
