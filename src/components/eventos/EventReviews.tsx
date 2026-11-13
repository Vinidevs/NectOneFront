'use client'

import { useCallback, useEffect, useState } from 'react'
import { MessageSquareText, Pencil, Star } from 'lucide-react'
import { listReviews, type Review, type ReviewSummary } from '@/api/reviews'
import { StarDisplay } from '@/components/ui/StarRating'
import { ReviewModal } from './ReviewModal'
import { iniciais, plural } from '@/lib/formatters'

const PAGE_SIZE = 5
const dataAvaliacao = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

interface EventReviewsProps {
  eventoId: string
  eventoTitulo: string
  encerrado: boolean
  podeAvaliar: boolean
  minhaAvaliacao: { nota: number; comentario: string | null } | null
  /** Repassa média/total novos para o cabeçalho da página. */
  onResumo?: (resumo: { avaliacaoMedia: number | null; totalAvaliacoes: number; minhaAvaliacao: EventReviewsProps['minhaAvaliacao'] }) => void
}

/** Seção "Avaliações" do detalhe do evento: média, distribuição, lista e o botão de avaliar. */
export function EventReviews({ eventoId, eventoTitulo, encerrado, podeAvaliar, minhaAvaliacao, onResumo }: EventReviewsProps) {
  const [avaliacoes, setAvaliacoes] = useState<Review[]>([])
  const [resumo, setResumo] = useState<ReviewSummary | null>(null)
  const [pagina, setPagina] = useState({ atual: 0, total: 0 })
  const [carregando, setCarregando] = useState(true)
  const [carregandoMais, setCarregandoMais] = useState(false)
  const [modalAberto, setModalAberto] = useState(false)

  const buscar = useCallback(
    async (page: number) => {
      const { data } = await listReviews(eventoId, { page, pageSize: PAGE_SIZE })
      setAvaliacoes((atuais) => (page === 1 ? data.data : [...atuais, ...data.data]))
      setResumo(data.resumo)
      setPagina({ atual: data.page, total: data.totalPages })
      return data.resumo
    },
    [eventoId],
  )

  useEffect(() => {
    buscar(1)
      .catch(() => setResumo(null))
      .finally(() => setCarregando(false))
  }, [buscar])

  // Abrir pelo link da notificação ("Como foi o evento?") já rola até aqui.
  useEffect(() => {
    if (!carregando && window.location.hash === '#avaliacoes') {
      document.getElementById('avaliacoes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [carregando])

  async function carregarMais() {
    setCarregandoMais(true)
    try {
      await buscar(pagina.atual + 1)
    } finally {
      setCarregandoMais(false)
    }
  }

  async function aposSalvar(nova: EventReviewsProps['minhaAvaliacao']) {
    const atualizado = await buscar(1).catch(() => null)
    if (atualizado) onResumo?.({ avaliacaoMedia: atualizado.media, totalAvaliacoes: atualizado.total, minhaAvaliacao: nova })
  }

  // Evento que ainda não aconteceu e não tem avaliação: a seção só ocuparia espaço.
  if (!encerrado && !resumo?.total) return null

  const total = resumo?.total ?? 0

  return (
    <section id="avaliacoes" className="scroll-mt-24 border-t border-nect-border pt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-heading text-sm font-extrabold uppercase tracking-wide text-nect-gray">Avaliações</h2>
        {podeAvaliar && (
          <button
            type="button"
            onClick={() => setModalAberto(true)}
            className={
              minhaAvaliacao
                ? 'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-nect-border bg-white/5 px-4 py-2 text-sm font-semibold text-nect-white transition-colors hover:bg-white/10'
                : 'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform hover:-translate-y-px'
            }
          >
            {minhaAvaliacao ? <Pencil className="size-4" /> : <Star className="size-4" />}
            {minhaAvaliacao ? 'Editar minha avaliação' : 'Avaliar evento'}
          </button>
        )}
      </div>

      {carregando ? (
        <div className="mt-4 h-28 animate-pulse rounded-2xl bg-white/5" />
      ) : total === 0 ? (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-nect-border px-5 py-6 text-sm text-nect-gray">
          <MessageSquareText className="size-5 shrink-0 text-nect-violet" />
          {podeAvaliar ? 'Ninguém avaliou ainda. Seja a primeira pessoa a contar como foi!' : 'Este evento ainda não recebeu avaliações.'}
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-5 rounded-2xl border border-nect-border bg-nect-bg/60 p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-8">
            <div className="flex flex-row items-center gap-4 sm:flex-col sm:items-start sm:gap-1">
              <p className="font-heading text-5xl font-extrabold leading-none text-nect-white">
                {resumo!.media!.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}
              </p>
              <div>
                <StarDisplay value={resumo!.media!} />
                <p className="mt-1 text-xs text-nect-gray">{plural(total, 'avaliação', 'avaliações')}</p>
              </div>
            </div>

            <ul className="space-y-1.5" aria-label="Distribuição das notas">
              {([5, 4, 3, 2, 1] as const).map((nota) => {
                const qtd = resumo!.distribuicao[String(nota) as keyof ReviewSummary['distribuicao']] ?? 0
                const pct = total ? Math.round((qtd / total) * 100) : 0
                return (
                  <li key={nota} className="flex items-center gap-3 text-xs text-nect-gray" title={`${qtd} de ${total}`}>
                    <span className="w-3 tabular-nums">{nota}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                      <div className="h-full rounded-full bg-nect-coral" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-9 text-right tabular-nums">{pct}%</span>
                  </li>
                )
              })}
            </ul>
          </div>

          <ul className="mt-4 divide-y divide-nect-border">
            {avaliacoes.map((avaliacao) => (
              <li key={avaliacao.id} className="flex gap-3 py-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/5 font-heading text-xs font-bold text-nect-lilac">
                  {iniciais(avaliacao.usuario.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-sm font-semibold text-nect-white">{avaliacao.usuario.name}</p>
                    <StarDisplay value={avaliacao.nota} size="xs" />
                    <span className="text-xs text-nect-gray">{dataAvaliacao.format(new Date(avaliacao.updatedAt))}</span>
                  </div>
                  {avaliacao.comentario && (
                    <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-nect-white/85">
                      {avaliacao.comentario}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {pagina.atual < pagina.total && (
            <button
              type="button"
              onClick={carregarMais}
              disabled={carregandoMais}
              className="mt-2 cursor-pointer text-sm font-semibold text-nect-lilac underline-offset-4 hover:underline disabled:opacity-60"
            >
              {carregandoMais ? 'Carregando...' : 'Ver mais avaliações'}
            </button>
          )}
        </>
      )}

      {modalAberto && (
        <ReviewModal
          isOpen={modalAberto}
          onClose={() => setModalAberto(false)}
          eventoId={eventoId}
          eventoTitulo={eventoTitulo}
          atual={minhaAvaliacao}
          onSaved={aposSalvar}
        />
      )}
    </section>
  )
}
