'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CalendarClock, Ticket } from 'lucide-react'
import { InscricaoCard } from '@/components/eventos/InscricaoCard'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { useToast } from '@/components/ui/ToastProvider'
import { listMyRegistrations, type MyRegistration } from '@/api/registrations'
import { routes } from '@/lib/routes'

const PAGE_SIZE = 12

type Periodo = 'futuros' | 'passados'

interface Grupo {
  itens: MyRegistration[]
  page: number
  total: number
  totalPages: number
}

const grupoVazio: Grupo = { itens: [], page: 0, total: 0, totalPages: 0 }

export default function MinhasInscricoesPage() {
  return (
    <ProtectedRoute>
      <MinhasInscricoes />
    </ProtectedRoute>
  )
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

function MinhasInscricoes() {
  const { addToast } = useToast()

  const [grupos, setGrupos] = useState<Record<Periodo, Grupo>>({ futuros: grupoVazio, passados: grupoVazio })
  const [aba, setAba] = useState<Periodo>('futuros')
  const [carregando, setCarregando] = useState(true)
  const [carregandoMais, setCarregandoMais] = useState(false)

  const buscar = useCallback(async (periodo: Periodo, page: number) => {
    // Nos próximos entram também as filas de espera; nos realizados, só quem tinha vaga.
    const status = periodo === 'futuros' ? 'confirmada,lista_espera' : 'confirmada'
    const { data } = await listMyRegistrations({ periodo, page, pageSize: PAGE_SIZE, status })
    setGrupos((atual) => ({
      ...atual,
      [periodo]: {
        itens: page === 1 ? data.data : [...atual[periodo].itens, ...data.data],
        page: data.page,
        total: data.total,
        totalPages: data.totalPages,
      },
    }))
  }, [])

  useEffect(() => {
    // Os dois grupos de uma vez: as contagens aparecem nas abas desde o início.
    Promise.all([buscar('futuros', 1), buscar('passados', 1)])
      .catch(() =>
        addToast({
          type: 'error',
          title: 'Erro ao carregar inscrições',
          description: 'Não foi possível buscar as suas inscrições. Tente novamente.',
        }),
      )
      .finally(() => setCarregando(false))
  }, [buscar, addToast])

  async function carregarMais() {
    if (carregandoMais) return
    setCarregandoMais(true)
    try {
      await buscar(aba, grupos[aba].page + 1)
    } catch {
      addToast({
        type: 'error',
        title: 'Erro ao carregar inscrições',
        description: 'Não foi possível buscar a próxima página. Tente novamente.',
      })
    } finally {
      setCarregandoMais(false)
    }
  }

  const { futuros, passados } = grupos
  const semNenhuma = !carregando && futuros.total === 0 && passados.total === 0
  const grupoAtivo = grupos[aba]

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:pt-14">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-extrabold md:text-4xl">
            Minhas <span className="text-nect-violet">inscrições</span>
          </h1>
          <p className="mt-1 text-sm text-nect-gray">
            Seus ingressos para os próximos eventos e as avaliações dos que já passaram.
          </p>
        </div>

        {!semNenhuma && (
          <SegmentedControl
            className="md:w-80"
            value={aba}
            onChange={(valor) => setAba(valor as Periodo)}
            options={[
              { value: 'futuros', label: carregando ? 'Próximos' : `Próximos (${futuros.total})` },
              { value: 'passados', label: carregando ? 'Realizados' : `Realizados (${passados.total})` },
            ]}
          />
        )}
      </div>

      <section className="mt-8">
        {carregando ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : semNenhuma ? (
          <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-16 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-nect-border bg-nect-bg text-nect-violet">
              <Ticket className="size-6" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-extrabold text-nect-white">
              Você ainda não se inscreveu em nenhum evento
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-nect-gray">
              Explore os eventos da plataforma e garanta sua vaga no próximo.
            </p>
            <Link
              href={routes.eventos.lista}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0"
            >
              Explorar eventos
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : grupoAtivo.itens.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <CalendarClock className="size-6 text-nect-gray" />
            <p className="mt-3 text-sm text-nect-gray">
              {aba === 'futuros'
                ? 'Nenhum evento futuro na sua agenda.'
                : 'Nenhum dos eventos em que você se inscreveu aconteceu ainda.'}
            </p>
            {aba === 'futuros' && (
              <Link
                href={routes.eventos.lista}
                className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
              >
                Encontrar eventos
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {grupoAtivo.itens.map((inscricao) => (
                <InscricaoCard key={inscricao.id} inscricao={inscricao} />
              ))}
            </div>

            {grupoAtivo.page < grupoAtivo.totalPages && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={carregarMais}
                  disabled={carregandoMais}
                  className="cursor-pointer rounded-full border border-nect-violet px-6 py-2.5 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {carregandoMais ? 'Carregando...' : 'Carregar mais'}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
