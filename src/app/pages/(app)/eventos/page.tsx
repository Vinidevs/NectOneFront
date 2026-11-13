'use client'

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowUpDown,
  BadgeDollarSign,
  CalendarDays,
  Compass,
  LayoutGrid,
  Loader2,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Search,
  Shapes,
  Sparkles,
  Ticket,
  Wand2,
  X,
} from 'lucide-react'
import { Dropdown } from '@/components/ui/Dropdown'
import { Destaque, PageHeader } from '@/components/ui/PageHeader'
import EventCard from '@/components/ui/EventCard'
import { ParaVoce } from '@/components/eventos/ParaVoce'
import { MapaEventos } from '@/components/mapa'
import { listEventLocations, listEvents, type EventData, type ListEventsParams } from '@/api/events'
import { useToast } from '@/components/ui/ToastProvider'
import { CATEGORIAS } from '@/components/eventos/EventForm'
import { ROTULO_QUANDO, faixaDoQuando, interpretarBusca, type Quando } from '@/lib/buscaInteligente'
import { formatarDistancia, useLocalizacao, type Coordenadas } from '@/lib/geo'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 9
const RAIOS = [2, 5, 10, 25, 50, 100]
const QUANDOS: Quando[] = ['proximos', 'hoje', 'amanha', 'fim-de-semana', 'semana', 'mes', 'realizados']
// Exemplos que se revezam no placeholder, para mostrar que a busca entende frases.
const EXEMPLOS = ['shows grátis no fim de semana', 'tecnologia em Sobral', 'perto de mim hoje', 'corrida com vagas', 'cultura esta semana']

type Ordenar = 'data' | 'distancia' | 'populares'

interface Filtros {
  termo: string
  categoria: string
  local: string
  quando: Quando
  gratuito: boolean
  comVagas: boolean
  perto: boolean
  raioKm: number
  ordenar: Ordenar
}

const INICIAL: Filtros = {
  termo: '',
  categoria: '',
  local: '',
  quando: 'proximos',
  gratuito: false,
  comVagas: false,
  perto: false,
  raioKm: 25,
  ordenar: 'data',
}

function montarParams(f: Filtros, coords: Coordenadas | null): ListEventsParams {
  return {
    search: f.termo || undefined,
    categoria: f.categoria || undefined,
    local: f.local || undefined,
    ...faixaDoQuando(f.quando),
    periodo: f.quando === 'realizados' ? 'passados' : f.quando === 'todos' ? undefined : 'futuros',
    gratuito: f.gratuito || undefined,
    comVagas: f.comVagas || undefined,
    // Com localização liberada as distâncias aparecem sempre; o raio só com "perto de mim".
    lat: coords?.lat,
    lng: coords?.lng,
    raioKm: f.perto && coords ? f.raioKm : undefined,
    ordenar: f.ordenar === 'distancia' && !coords ? 'data' : f.ordenar,
  }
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
  const { coordenadas, estado: estadoLocal, pedir: pedirLocalizacao, esquecer: esquecerLocalizacao } = useLocalizacao()

  const [filtros, setFiltros] = useState<Filtros>(INICIAL)
  const [busca, setBusca] = useState('')
  const [entendido, setEntendido] = useState<string[] | null>(null)
  const [vista, setVista] = useState<'lista' | 'mapa'>('lista')
  const [locais, setLocais] = useState<string[]>([])

  const [eventos, setEventos] = useState<EventData[]>([])
  const [eventosMapa, setEventosMapa] = useState<EventData[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [carregandoMais, setCarregandoMais] = useState(false)

  const [exemplo, setExemplo] = useState(0)

  const atualizar = (parcial: Partial<Filtros>) => setFiltros((atual) => ({ ...atual, ...parcial }))

  useEffect(() => {
    const timer = setInterval(() => setExemplo((i) => (i + 1) % EXEMPLOS.length), 3500)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    listEventLocations()
      .then(({ data }) => setLocais(data))
      .catch(() => setLocais([]))
  }, [])

  // Digitando: busca textual simples, com debounce. Enter: busca inteligente.
  useEffect(() => {
    const timer = setTimeout(() => setFiltros((atual) => (atual.termo === busca.trim() ? atual : { ...atual, termo: busca.trim() })), 450)
    return () => clearTimeout(timer)
  }, [busca])

  const params = useMemo(() => montarParams(filtros, coordenadas), [filtros, coordenadas])

  const buscarEventos = useCallback(
    async (alvo: number, append: boolean) => {
      if (append) setCarregandoMais(true)
      else setCarregando(true)
      try {
        const { data } = await listEvents({ ...params, page: alvo, pageSize: PAGE_SIZE })
        setEventos((prev) => (append ? [...prev, ...data.data] : data.data))
        setPage(data.page)
        setTotalPages(data.totalPages)
        setTotal(data.total)
      } catch {
        addToast({ type: 'error', title: 'Erro ao carregar eventos', description: 'Não foi possível buscar os eventos. Tente novamente.' })
      } finally {
        setCarregando(false)
        setCarregandoMais(false)
      }
    },
    [params, addToast],
  )

  useEffect(() => {
    buscarEventos(1, false)
  }, [buscarEventos])

  // O mapa mostra tudo que bate com os filtros de uma vez (até 100 pins).
  useEffect(() => {
    if (vista !== 'mapa') return
    let ativo = true
    listEvents({ ...params, page: 1, pageSize: 100 })
      .then(({ data }) => ativo && setEventosMapa(data.data))
      .catch(() => ativo && setEventosMapa([]))
    return () => {
      ativo = false
    }
  }, [vista, params])

  async function ativarPertoDeMim(): Promise<boolean> {
    const atual = coordenadas ?? (await pedirLocalizacao())
    if (!atual) {
      addToast({
        type: 'error',
        title: 'Não conseguimos sua localização',
        description: 'Libere o acesso à localização no navegador para ver o que acontece perto de você.',
      })
      return false
    }
    atualizar({ perto: true, ordenar: 'distancia' })
    return true
  }

  async function buscaInteligente(frase: string) {
    const achado = interpretarBusca(frase, locais)
    if (!achado) {
      setEntendido(null)
      atualizar({ termo: frase.trim() })
      return
    }

    const rotulos: string[] = []
    const novo: Partial<Filtros> = { termo: achado.termo }
    if (achado.categoria) {
      novo.categoria = achado.categoria
      rotulos.push(achado.categoria)
    }
    if (achado.local) {
      novo.local = achado.local
      rotulos.push(achado.local)
    }
    if (achado.quando) {
      novo.quando = achado.quando
      rotulos.push(ROTULO_QUANDO[achado.quando])
    }
    if (achado.gratuito) {
      novo.gratuito = true
      rotulos.push('Grátis')
    }
    if (achado.comVagas) {
      novo.comVagas = true
      rotulos.push('Com vagas')
    }
    if (achado.emAlta) {
      novo.ordenar = 'populares'
      rotulos.push('Em alta')
    }
    if (achado.termo) rotulos.push(`"${achado.termo}"`)

    setBusca(achado.termo)
    atualizar(novo)
    if (achado.perto && (await ativarPertoDeMim())) rotulos.push('Perto de você')
    setEntendido(rotulos)
  }

  function enviarBusca(e: FormEvent) {
    e.preventDefault()
    void buscaInteligente(busca)
  }

  function limparTudo() {
    setFiltros(INICIAL)
    setBusca('')
    setEntendido(null)
  }

  const filtrosAtivos = [
    filtros.termo && { chave: 'termo', rotulo: `"${filtros.termo}"`, limpar: () => (setBusca(''), atualizar({ termo: '' })) },
    filtros.categoria && { chave: 'categoria', rotulo: filtros.categoria, limpar: () => atualizar({ categoria: '' }) },
    filtros.local && { chave: 'local', rotulo: filtros.local, limpar: () => atualizar({ local: '' }) },
    filtros.quando !== 'proximos' && { chave: 'quando', rotulo: ROTULO_QUANDO[filtros.quando], limpar: () => atualizar({ quando: 'proximos' }) },
    filtros.gratuito && { chave: 'gratuito', rotulo: 'Grátis', limpar: () => atualizar({ gratuito: false }) },
    filtros.comVagas && { chave: 'vagas', rotulo: 'Com vagas', limpar: () => atualizar({ comVagas: false }) },
    filtros.perto && {
      chave: 'perto',
      rotulo: `Até ${filtros.raioKm} km de você`,
      limpar: () => atualizar({ perto: false, ordenar: filtros.ordenar === 'distancia' ? 'data' : filtros.ordenar }),
    },
    filtros.ordenar === 'populares' && { chave: 'alta', rotulo: 'Em alta', limpar: () => atualizar({ ordenar: 'data' }) },
  ].filter(Boolean) as { chave: string; rotulo: string; limpar: () => void }[]

  const semFiltros = filtrosAtivos.length === 0
  const buscandoLocal = estadoLocal === 'buscando'

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:pt-14">
      <section>
        <PageHeader
          eyebrow={{ icone: Compass, texto: 'Descubra' }}
          titulo={
            <>
              O que está rolando
              <br className="hidden sm:block" /> <Destaque>perto de você</Destaque>
            </>
          }
          descricao="Shows, feiras, meetups e encontros. Encontre pelo mapa, pela distância ou só descrevendo o que você quer fazer."
        />

        {/* Busca inteligente + perto de mim */}
        <div className="mt-8 flex flex-col gap-2 rounded-[22px] border border-nect-border bg-nect-card/60 p-2 shadow-[0_24px_70px_-36px_rgba(108,77,246,.55)] backdrop-blur-xl sm:flex-row">
          <form onSubmit={enviarBusca} className="flex flex-1 items-center gap-3 rounded-2xl bg-nect-bg/80 px-4 py-3 ring-1 ring-transparent transition focus-within:ring-nect-violet/60">
            <Search className="size-5 shrink-0 text-nect-gray" strokeWidth={2} />
            <label htmlFor="busca" className="sr-only">
              Buscar eventos
            </label>
            <input
              id="busca"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={`Ex: "${EXEMPLOS[exemplo]}"`}
              className="w-full min-w-0 bg-transparent text-[15px] text-nect-white outline-none placeholder:text-nect-gray [&::-webkit-search-cancel-button]:hidden"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca('')}
                aria-label="Limpar busca"
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-nect-gray transition-colors hover:bg-white/5 hover:text-nect-white"
              >
                <X className="size-4" />
              </button>
            )}
            <button
              type="submit"
              title="Busca inteligente: entende cidade, data, preço e categoria"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-nect-violet px-3.5 py-2 text-xs font-semibold text-nect-white transition-colors hover:bg-nect-violet/90"
            >
              <Wand2 className="size-3.5" />
              <span className="hidden sm:inline">Buscar</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => (filtros.perto ? atualizar({ perto: false, ordenar: 'data' }) : void ativarPertoDeMim())}
            disabled={buscandoLocal}
            aria-pressed={filtros.perto}
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition-all duration-200 disabled:cursor-wait',
              filtros.perto
                ? 'bg-brand-gradient text-nect-white shadow-lg shadow-nect-violet/30'
                : 'bg-white/5 text-nect-white hover:bg-white/10',
            )}
          >
            {buscandoLocal ? <Loader2 className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
            {filtros.perto ? 'Perto de você' : 'Perto de mim'}
          </button>
        </div>

        {entendido && (
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 px-2 text-xs text-nect-gray motion-safe:animate-in motion-safe:fade-in">
            <Sparkles className="size-3.5 text-nect-coral" />
            Entendi:
            {entendido.map((r) => (
              <span key={r} className="font-semibold text-nect-white">
                {r}
              </span>
            ))}
          </p>
        )}

        {/* Filtros: tudo em selects compactos */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap">
          <Dropdown
            className="lg:w-44"
            rotulo="Quando"
            icone={CalendarDays}
            valor={filtros.quando}
            padrao="proximos"
            opcoes={QUANDOS.map((q) => ({ valor: q, rotulo: ROTULO_QUANDO[q] }))}
            onChange={(quando) => atualizar({ quando })}
          />
          <Dropdown
            className="lg:w-44"
            rotulo="Categoria"
            icone={Shapes}
            valor={filtros.categoria}
            padrao=""
            opcoes={[{ valor: '', rotulo: 'Todas' }, ...CATEGORIAS.map((c) => ({ valor: c, rotulo: c }))]}
            onChange={(categoria) => atualizar({ categoria })}
          />
          <Dropdown
            className="lg:w-48"
            rotulo="Cidade"
            icone={MapPin}
            valor={filtros.local}
            padrao=""
            opcoes={[{ valor: '', rotulo: 'Todas as cidades', curto: 'Todas' }, ...locais.map((l) => ({ valor: l, rotulo: l, curto: l.split(',')[0] }))]}
            onChange={(local) => atualizar({ local })}
          />
          <Dropdown
            className="lg:w-40"
            rotulo="Preço"
            icone={BadgeDollarSign}
            valor={filtros.gratuito ? 'gratis' : 'todos'}
            padrao="todos"
            opcoes={[
              { valor: 'todos', rotulo: 'Qualquer preço', curto: 'Qualquer' },
              { valor: 'gratis', rotulo: 'Só gratuitos', curto: 'Gratuitos' },
            ]}
            onChange={(v) => atualizar({ gratuito: v === 'gratis' })}
          />
          <Dropdown
            className="lg:w-40"
            rotulo="Vagas"
            icone={Ticket}
            valor={filtros.comVagas ? 'com' : 'todas'}
            padrao="todas"
            opcoes={[
              { valor: 'todas', rotulo: 'Todos' },
              { valor: 'com', rotulo: 'Com vagas', descricao: 'Esconde os esgotados' },
            ]}
            onChange={(v) => atualizar({ comVagas: v === 'com' })}
          />
          <Dropdown
            className="lg:w-44"
            rotulo="Ordenar"
            icone={ArrowUpDown}
            valor={filtros.ordenar === 'distancia' && !coordenadas ? 'data' : filtros.ordenar}
            padrao="data"
            opcoes={[
              { valor: 'data', rotulo: 'Data mais próxima', curto: 'Data' },
              { valor: 'distancia', rotulo: 'Mais perto de mim', curto: 'Distância', descricao: 'Usa sua localização' },
              { valor: 'populares', rotulo: 'Em alta', descricao: 'Mais inscrições na semana' },
            ]}
            onChange={(ordenar) => {
              if (ordenar === 'distancia' && !coordenadas) void ativarPertoDeMim()
              else atualizar({ ordenar })
            }}
          />
          {filtros.perto && (
            <Dropdown
              className="lg:w-36"
              rotulo="Raio"
              icone={LocateFixed}
              valor={filtros.raioKm}
              opcoes={RAIOS.map((raio) => ({ valor: raio, rotulo: `Até ${raio} km` }))}
              onChange={(raioKm) => atualizar({ raioKm })}
            />
          )}
        </div>

        {coordenadas && !filtros.perto && (
          <button
            type="button"
            onClick={esquecerLocalizacao}
            className="mt-3 cursor-pointer px-1 text-xs text-nect-gray underline-offset-4 hover:text-nect-white hover:underline"
          >
            Mostrando distâncias a partir da sua localização · esquecer
          </button>
        )}
      </section>

      {semFiltros && vista === 'lista' && <ParaVoce coordenadas={coordenadas} />}

      <section className="mt-10">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-extrabold">
              {filtros.perto
                ? 'Perto de você'
                : filtros.quando === 'realizados'
                  ? 'Eventos que já aconteceram'
                  : semFiltros
                    ? 'Próximos eventos'
                    : 'Resultados'}
            </h2>
            <p className="mt-0.5 text-sm text-nect-gray">
              {carregando ? 'Buscando...' : `${total} evento${total !== 1 ? 's' : ''}`}
              {filtros.perto && coordenadas && !carregando && eventos[0]?.distanciaKm != null && (
                <> · o mais perto fica a {formatarDistancia(eventos[0].distanciaKm)}</>
              )}
            </p>
          </div>

          <div className="inline-flex self-start rounded-full border border-nect-border bg-nect-bg p-1" role="group" aria-label="Forma de exibir">
            {(
              [
                ['lista', LayoutGrid, 'Lista'],
                ['mapa', MapIcon, 'Mapa'],
              ] as const
            ).map(([valor, Icone, rotulo]) => (
              <button
                key={valor}
                type="button"
                onClick={() => setVista(valor)}
                aria-pressed={vista === valor}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                  vista === valor ? 'bg-nect-violet text-nect-white' : 'text-nect-gray hover:text-nect-white',
                )}
              >
                <Icone className="size-4" />
                {rotulo}
              </button>
            ))}
          </div>
        </div>

        {filtrosAtivos.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {filtrosAtivos.map((f) => (
              <button
                key={f.chave}
                type="button"
                onClick={f.limpar}
                aria-label={`Remover filtro ${f.rotulo}`}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-nect-violet/40 bg-nect-violet/10 py-1 pl-3 pr-2 text-xs font-semibold text-nect-white transition-colors hover:border-nect-coral/50 hover:bg-nect-coral/10"
              >
                {f.rotulo}
                <X className="size-3.5 text-nect-gray" />
              </button>
            ))}
            <button type="button" onClick={limparTudo} className="cursor-pointer px-2 text-xs font-semibold text-nect-lilac hover:text-nect-white">
              Limpar tudo
            </button>
          </div>
        )}

        {vista === 'mapa' ? (
          <div className="relative h-[65vh] min-h-[420px] overflow-hidden rounded-2xl border border-nect-border">
            <MapaEventos eventos={eventosMapa} voce={coordenadas} raioKm={filtros.perto ? filtros.raioKm : null} />
            {eventosMapa.length > 0 && eventosMapa.every((e) => e.latitude === null) && (
              <p className="absolute inset-x-4 bottom-4 z-[1000] rounded-xl border border-nect-border bg-nect-card/95 px-4 py-3 text-sm text-nect-gray">
                Nenhum destes eventos marcou o local no mapa ainda.
              </p>
            )}
          </div>
        ) : carregando ? (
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
                  style={{ animationDelay: `${Math.min(index % PAGE_SIZE, 8) * 40}ms` }}
                >
                  <EventCard evento={evento} apagado={filtros.quando === 'realizados'} />
                </div>
              ))}
            </div>

            {page < totalPages && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => !carregandoMais && buscarEventos(page + 1, true)}
                  disabled={carregandoMais}
                  className="cursor-pointer rounded-full border border-nect-border px-6 py-2.5 text-sm font-semibold text-nect-white transition-colors duration-200 hover:border-nect-violet disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {carregandoMais ? 'Carregando...' : 'Carregar mais eventos'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="py-20 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-nect-border text-nect-gray">
              {filtros.perto ? <LocateFixed className="size-[22px]" /> : <Search className="size-[22px]" strokeWidth={1.8} />}
            </div>
            <p className="mt-4 font-heading text-lg font-extrabold">
              {filtros.perto && filtrosAtivos.length === 1
                ? `Nada até ${filtros.raioKm} km de você`
                : filtrosAtivos.length > 1
                  ? 'Nenhum evento com todos esses filtros'
                  : 'Nenhum evento encontrado'}
            </p>
            <p className="mt-1 text-sm text-nect-gray">
              {filtrosAtivos.length > 1
                ? 'Toque num filtro acima para removê-lo, ou aumente o raio.'
                : filtros.perto
                  ? 'Aumente o raio para ver o que acontece mais longe.'
                  : 'Tente ajustar a busca ou limpar os filtros.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {filtros.perto && filtros.raioKm < 100 && (
                <button
                  type="button"
                  onClick={() => atualizar({ raioKm: RAIOS.find((r) => r > filtros.raioKm) ?? 100 })}
                  className="cursor-pointer rounded-full bg-nect-violet px-5 py-2 text-sm font-semibold text-nect-white transition-colors hover:bg-nect-violet/90"
                >
                  Aumentar para {RAIOS.find((r) => r > filtros.raioKm) ?? 100} km
                </button>
              )}
              <button
                type="button"
                onClick={limparTudo}
                className="cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
              >
                Limpar filtros
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
