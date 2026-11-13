'use client'

import { useState } from 'react'
import axios from 'axios'
import { Loader2, Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { StarInput } from '@/components/ui/StarRating'
import { useToast } from '@/components/ui/ToastProvider'
import { deleteMyReview, saveReview } from '@/api/reviews'

const LIMITE = 1000

interface ReviewModalProps {
  isOpen: boolean
  onClose: () => void
  eventoId: string
  eventoTitulo: string
  atual: { nota: number; comentario: string | null } | null
  /** Avaliação salva (ou null quando a pessoa excluiu). */
  onSaved: (avaliacao: { nota: number; comentario: string | null } | null) => void
}

/** Renderizar só quando aberto: cada abertura monta de novo e parte do que está salvo. */
export function ReviewModal({ isOpen, onClose, eventoId, eventoTitulo, atual, onSaved }: ReviewModalProps) {
  const { addToast } = useToast()
  const [nota, setNota] = useState(atual?.nota ?? 0)
  const [comentario, setComentario] = useState(atual?.comentario ?? '')
  const [salvando, setSalvando] = useState(false)
  const [excluindo, setExcluindo] = useState(false)

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    if (!nota) return
    setSalvando(true)
    try {
      const { data } = await saveReview(eventoId, { nota, comentario: comentario.trim() || null })
      onSaved({ nota: data.nota, comentario: data.comentario })
      addToast({
        type: 'success',
        title: atual ? 'Avaliação atualizada' : 'Obrigado pela avaliação!',
        description: 'Sua opinião ajuda o organizador e outros participantes.',
      })
      onClose()
    } catch (error) {
      const message = axios.isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined
      addToast({ type: 'error', title: 'Não foi possível salvar', description: message ?? 'Tente novamente em instantes.' })
    } finally {
      setSalvando(false)
    }
  }

  async function excluir() {
    setExcluindo(true)
    try {
      await deleteMyReview(eventoId)
      onSaved(null)
      addToast({ type: 'success', title: 'Avaliação excluída', description: 'Você pode avaliar de novo quando quiser.' })
      onClose()
    } catch {
      addToast({ type: 'error', title: 'Não foi possível excluir', description: 'Tente novamente em instantes.' })
    } finally {
      setExcluindo(false)
    }
  }

  const ocupado = salvando || excluindo

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !ocupado && onClose()}
      title={atual ? 'Editar avaliação' : 'Avaliar evento'}
      description={<>Como foi <strong className="text-nect-white">{eventoTitulo}</strong>?</>}
    >
      <form onSubmit={salvar} className="flex flex-col gap-5">
        <StarInput value={nota} onChange={setNota} disabled={ocupado} />

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-nect-gray">Comentário (opcional)</span>
          <textarea
            value={comentario}
            onChange={(e) => setComentario(e.target.value.slice(0, LIMITE))}
            rows={4}
            disabled={ocupado}
            placeholder="O que você mais gostou? O que poderia melhorar?"
            className="resize-none rounded-xl border border-nect-border bg-nect-bg px-4 py-3 text-sm text-nect-white outline-none transition-colors placeholder:text-nect-gray/70 focus:border-nect-violet"
          />
          <span className="self-end text-xs tabular-nums text-nect-gray">
            {comentario.length}/{LIMITE}
          </span>
        </label>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {atual ? (
            <button
              type="button"
              onClick={excluir}
              disabled={ocupado}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold text-nect-coral transition-colors hover:bg-nect-coral/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {excluindo ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              Excluir
            </button>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={!nota || ocupado}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {salvando && <Loader2 className="size-4 animate-spin" />}
            {atual ? 'Salvar alterações' : 'Enviar avaliação'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
