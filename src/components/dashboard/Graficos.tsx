'use client'

import { useState } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

const mesesCurtos = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** "2026-11-13" → "13 nov" (sem passar por Date, para o fuso não trocar o dia). */
export function diaCurto(iso: string) {
  const [, mes, dia] = iso.split('-').map(Number)
  return `${dia} ${mesesCurtos[mes - 1]}`
}

/** Teto "redondo" do eixo e o passo das linhas de grade (1, 2 ou 5 × 10^n). */
function escala(maximo: number) {
  if (maximo <= 4) return { topo: Math.max(maximo, 1), passo: 1 }
  const bruto = maximo / 4
  const potencia = 10 ** Math.floor(Math.log10(bruto))
  const passo = [1, 2, 5, 10].map((m) => m * potencia).find((p) => p >= bruto)!
  return { topo: Math.ceil(maximo / passo) * passo, passo }
}

/**
 * Colunas de inscrições por dia: uma série, então sem legenda (o título diz o
 * que é). Barras finas com ponta arredondada, grade discreta, rótulos de data
 * esparsos e tooltip por coluna (mouse, foco do teclado e toque).
 */
export function GraficoInscricoesPorDia({ serie }: { serie: { data: string; total: number }[] }) {
  const [ativo, setAtivo] = useState<number | null>(null)
  const maximo = Math.max(...serie.map((p) => p.total), 0)
  const { topo, passo } = escala(maximo)
  const linhas = Array.from({ length: Math.floor(topo / passo) + 1 }, (_, i) => i * passo)
  const intervaloRotulo = Math.ceil(serie.length / 6)
  const total = serie.reduce((t, p) => t + p.total, 0)

  if (total === 0) {
    return (
      <div className="grid h-full min-h-48 place-items-center rounded-xl border border-dashed border-nect-border text-sm text-nect-gray">
        Nenhuma inscrição neste período.
      </div>
    )
  }

  // Ocupa a altura que o card tiver (no desktop ele acompanha o card do próximo evento).
  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-48 flex-1 pl-8" onMouseLeave={() => setAtivo(null)}>
        {/* Grade e eixo Y */}
        {linhas.map((valor) => (
          <div
            key={valor}
            className="pointer-events-none absolute inset-x-0 flex items-center gap-2"
            style={{ bottom: `${(valor / topo) * 100}%`, transform: 'translateY(50%)' }}
          >
            <span className="w-6 text-right text-[11px] tabular-nums text-nect-gray">{valor}</span>
            <span className={cn('h-px flex-1', valor === 0 ? 'bg-nect-gray/40' : 'bg-nect-border')} />
          </div>
        ))}

        <div className="absolute inset-y-0 left-8 right-0 flex items-end gap-[2px]">
          {serie.map((ponto, i) => (
            <button
              key={ponto.data}
              type="button"
              aria-label={`${diaCurto(ponto.data)}: ${ponto.total} ${ponto.total === 1 ? 'inscrição' : 'inscrições'}`}
              onMouseEnter={() => setAtivo(i)}
              onFocus={() => setAtivo(i)}
              onBlur={() => setAtivo(null)}
              onClick={() => setAtivo(i)}
              className="relative flex h-full min-w-0 flex-1 cursor-default items-end justify-center rounded-sm outline-none focus-visible:bg-white/5"
            >
              {ativo === i && <span className="absolute inset-0 rounded-sm bg-white/[0.04]" />}
              <span
                className={cn(
                  'relative w-full max-w-6 rounded-t-[4px] transition-[height,background-color] duration-300',
                  ativo === i ? 'bg-nect-lilac' : 'bg-nect-violet',
                )}
                style={{ height: `${(ponto.total / topo) * 100}%` }}
              />
            </button>
          ))}
        </div>

        {ativo !== null && (
          <div
            role="status"
            className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl border border-nect-border bg-nect-bg px-3 py-2 text-xs shadow-xl"
            style={{
              left: `calc(2rem + (100% - 2rem) * ${(ativo + 0.5) / serie.length})`,
            }}
          >
            <p className="text-nect-gray">{diaCurto(serie[ativo].data)}</p>
            <p className="font-semibold text-nect-white">
              {serie[ativo].total} {serie[ativo].total === 1 ? 'inscrição' : 'inscrições'}
            </p>
          </div>
        )}
      </div>

      {/* Eixo X: poucas datas, para não embolar */}
      <div className="relative ml-8 mt-2 h-4">
        {serie.map((ponto, i) =>
          i % intervaloRotulo === 0 || i === serie.length - 1 ? (
            <span
              key={ponto.data}
              className={cn(
                'absolute whitespace-nowrap text-[11px] text-nect-gray',
                i === serie.length - 1 ? '-translate-x-full' : i === 0 ? '' : '-translate-x-1/2',
                i !== serie.length - 1 && serie.length - 1 - i < intervaloRotulo / 2 && 'hidden',
                // No celular cabe metade das datas: some um rótulo a cada dois (o primeiro e "hoje" ficam).
                i !== 0 && i !== serie.length - 1 && (i / intervaloRotulo) % 2 === 1 && 'max-sm:hidden',
              )}
              style={{ left: `${((i + (i === serie.length - 1 ? 1 : i === 0 ? 0 : 0.5)) / serie.length) * 100}%` }}
            >
              {i === serie.length - 1 ? 'hoje' : diaCurto(ponto.data)}
            </span>
          ) : null,
        )}
      </div>
    </div>
  )
}

interface BarraEvento {
  id: string
  titulo: string
  inscritos: number
  capacidade: number | null
  visualizacoes: number
  href: string
}

/**
 * Barras horizontais de inscritos por evento: valor na ponta da barra, título
 * do evento acima (texto nunca na cor da série) e tooltip com o contexto.
 */
export function GraficoInscritosPorEvento({ eventos }: { eventos: BarraEvento[] }) {
  const [ativo, setAtivo] = useState<string | null>(null)
  const maximo = Math.max(...eventos.map((e) => e.inscritos), 1)

  return (
    <ul className="space-y-3.5">
      {eventos.map((evento) => {
        const pct = (evento.inscritos / maximo) * 100
        const conversao = evento.visualizacoes ? Math.round((evento.inscritos / evento.visualizacoes) * 100) : null
        return (
          <li key={evento.id} className="relative" onMouseEnter={() => setAtivo(evento.id)} onMouseLeave={() => setAtivo(null)}>
            <Link
              href={evento.href}
              onFocus={() => setAtivo(evento.id)}
              onBlur={() => setAtivo(null)}
              className="block cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-nect-violet"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="truncate text-sm text-nect-white/90">{evento.titulo}</span>
                {evento.capacidade && (
                  <span className="shrink-0 text-[11px] tabular-nums text-nect-gray">de {evento.capacidade}</span>
                )}
              </span>
              <span className="mt-1.5 flex items-center gap-2">
                <span className="h-3 flex-1">
                  <span
                    className={cn(
                      'block h-full min-w-1 rounded-r-[4px] transition-[width,background-color] duration-500',
                      ativo === evento.id ? 'bg-nect-lilac' : 'bg-nect-violet',
                    )}
                    style={{ width: `${Math.max(pct, evento.inscritos ? 2 : 0)}%` }}
                  />
                </span>
                <span className="w-8 shrink-0 text-right text-sm font-semibold tabular-nums text-nect-white">{evento.inscritos}</span>
              </span>
            </Link>

            {ativo === evento.id && (
              <div className="pointer-events-none absolute right-10 top-0 z-10 -translate-y-full rounded-xl border border-nect-border bg-nect-bg px-3 py-2 text-xs shadow-xl">
                <p className="font-semibold text-nect-white">{evento.inscritos} inscritos</p>
                <p className="text-nect-gray">
                  {evento.visualizacoes} visualizações{conversao !== null && ` · ${conversao}% de conversão`}
                </p>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
