'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Calendar, CheckCircle2, Download, MapPin } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'

interface TicketModalProps {
  isOpen: boolean
  onClose: () => void
  codigo: string
  checkinEm: string | null
  evento: { titulo: string; dataHora: string; local: string; endereco?: string | null }
  participante?: string
}

const dataIngresso = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeStyle: 'short' })
const horaCheckin = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

/** "K7QX2M9P" → "K7QX 2M9P": mais fácil de ditar na portaria. */
export function formatarCodigo(codigo: string) {
  return codigo.length === 8 ? `${codigo.slice(0, 4)} ${codigo.slice(4)}` : codigo
}

/**
 * Ingresso do participante: QR Code com o código da inscrição, que o
 * organizador lê na tela de check-in. O código também aparece em texto para
 * quem preferir digitar.
 */
export function TicketModal({ isOpen, onClose, codigo, checkinEm, evento, participante }: TicketModalProps) {
  const [qr, setQr] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    let ativo = true
    // Escuro sobre branco e margem de 2 módulos: leitura confiável em qualquer câmera.
    QRCode.toDataURL(codigo, { width: 560, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#111014', light: '#ffffff' } })
      .then((url) => ativo && setQr(url))
      .catch(() => ativo && setQr(null))
    return () => {
      ativo = false
    }
  }, [isOpen, codigo])

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Seu ingresso" description="Mostre este QR Code na entrada do evento.">
      <div className="overflow-hidden rounded-2xl border border-nect-border bg-nect-bg">
        <div className="bg-brand-gradient px-5 py-4">
          <p className="font-heading text-lg font-extrabold leading-snug text-nect-white">{evento.titulo}</p>
          {participante && <p className="mt-0.5 text-sm text-nect-white/85">{participante}</p>}
        </div>

        <div className="flex flex-col items-center px-5 pb-5 pt-6">
          <div className="grid size-56 place-items-center rounded-2xl bg-white p-2">
            {qr ? (
              <img src={qr} alt={`QR Code do ingresso ${codigo}`} className="size-full" />
            ) : (
              <div className="size-full animate-pulse rounded-xl bg-nect-gray/20" />
            )}
          </div>

          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-nect-gray">Código do ingresso</p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-[0.25em] text-nect-white">{formatarCodigo(codigo)}</p>

          {checkinEm ? (
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-nect-violet/30 bg-nect-violet/10 px-3 py-1 text-xs font-semibold text-nect-lilac">
              <CheckCircle2 className="size-3.5" />
              Check-in feito em {horaCheckin.format(new Date(checkinEm))}
            </span>
          ) : null}
        </div>

        {/* Picote do ingresso */}
        <div className="relative border-t border-dashed border-nect-border">
          <span className="absolute -left-3 -top-3 size-6 rounded-full bg-nect-card" />
          <span className="absolute -right-3 -top-3 size-6 rounded-full bg-nect-card" />
        </div>

        <dl className="space-y-2.5 px-5 py-4 text-sm">
          <div className="flex items-start gap-2 text-nect-white">
            <Calendar className="mt-0.5 size-4 shrink-0 text-nect-violet" />
            <span className="first-letter:uppercase">{dataIngresso.format(new Date(evento.dataHora))}</span>
          </div>
          <div className="flex items-start gap-2 text-nect-white">
            <MapPin className="mt-0.5 size-4 shrink-0 text-nect-violet" />
            <span>
              {evento.local}
              {evento.endereco && <span className="block text-xs text-nect-gray">{evento.endereco}</span>}
            </span>
          </div>
        </dl>
      </div>

      {qr && (
        <a
          href={qr}
          download={`ingresso-${codigo}.png`}
          className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-nect-border bg-white/5 px-5 py-2.5 text-sm font-semibold text-nect-white transition-colors duration-200 hover:bg-white/10"
        >
          <Download className="size-4" />
          Baixar QR Code
        </a>
      )}
    </Modal>
  )
}
