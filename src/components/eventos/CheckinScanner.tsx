'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import jsQR from 'jsqr'
import { AlertTriangle, Camera, CameraOff, CheckCircle2, History, Keyboard, Loader2, UserCheck, XCircle } from 'lucide-react'
import { checkin, listParticipants, type CheckinResult } from '@/api/registrations'
import { cn } from '@/lib/utils'

type Resultado =
  | { tipo: 'ok'; dados: CheckinResult }
  | { tipo: 'repetido'; dados: CheckinResult }
  | { tipo: 'erro'; mensagem: string; codigo: string }

interface BarcodeDetectorLike {
  detect: (fonte: CanvasImageSource) => Promise<{ rawValue: string }[]>
}
declare global {
  interface Window {
    BarcodeDetector?: new (opcoes: { formats: string[] }) => BarcodeDetectorLike
  }
}

const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
/** Mesmo código lido de novo dentro desse intervalo é ignorado (a câmera lê várias vezes por segundo). */
const JANELA_REPETICAO = 4000

function mensagemDeErro(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (!error.response) return 'Sem conexão com o servidor.'
    return error.response.data?.message ?? 'Não foi possível validar o ingresso.'
  }
  return 'Não foi possível validar o ingresso.'
}

/**
 * Portaria do evento: lê o QR Code do ingresso pela câmera (BarcodeDetector
 * nativo quando existe, jsQR como reserva) ou aceita o código digitado.
 */
export function CheckinScanner({ eventoId, encerrado }: { eventoId: string; encerrado: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const frameRef = useRef<number>(0)
  const ultimaLeitura = useRef<{ codigo: string; em: number }>({ codigo: '', em: 0 })
  const ocupado = useRef(false)

  const [camera, setCamera] = useState<'desligada' | 'iniciando' | 'ligada' | 'erro'>('desligada')
  const [erroCamera, setErroCamera] = useState('')
  const [codigoDigitado, setCodigoDigitado] = useState('')
  const [validando, setValidando] = useState(false)
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [historico, setHistorico] = useState<CheckinResult[]>([])
  const [resumo, setResumo] = useState<{ confirmados: number; checkins: number } | null>(null)

  useEffect(() => {
    listParticipants(eventoId, { pageSize: 1 })
      .then(({ data }) => setResumo(data.resumo))
      .catch(() => setResumo(null))
  }, [eventoId])

  const validar = useCallback(
    async (codigo: string) => {
      if (ocupado.current) return
      ocupado.current = true
      setValidando(true)
      try {
        const { data } = await checkin(eventoId, { codigo })
        setResultado({ tipo: data.jaRealizado ? 'repetido' : 'ok', dados: data })
        if (!data.jaRealizado) {
          setHistorico((atual) => [data, ...atual].slice(0, 8))
          setResumo((atual) => (atual ? { ...atual, checkins: atual.checkins + 1 } : atual))
          navigator.vibrate?.(120)
        } else {
          navigator.vibrate?.([60, 60, 60])
        }
      } catch (error) {
        setResultado({ tipo: 'erro', mensagem: mensagemDeErro(error), codigo })
        navigator.vibrate?.([200, 80, 200])
      } finally {
        ocupado.current = false
        setValidando(false)
      }
    },
    [eventoId],
  )

  const pararCamera = useCallback(() => {
    cancelAnimationFrame(frameRef.current)
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCamera((atual) => (atual === 'erro' ? atual : 'desligada'))
  }, [])

  useEffect(() => pararCamera, [pararCamera])

  async function ligarCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamera('erro')
      setErroCamera('Este navegador não dá acesso à câmera. Use o campo de código abaixo.')
      return
    }

    setCamera('iniciando')
    setErroCamera('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      streamRef.current = stream
      const video = videoRef.current!
      video.srcObject = stream
      await video.play()
      setCamera('ligada')
      iniciarLeitura()
    } catch (error) {
      setCamera('erro')
      const nome = (error as DOMException).name
      setErroCamera(
        nome === 'NotAllowedError'
          ? 'Permissão da câmera negada. Libere o acesso nas configurações do navegador ou digite o código.'
          : nome === 'NotFoundError'
            ? 'Nenhuma câmera encontrada neste aparelho. Digite o código do ingresso.'
            : 'Não foi possível abrir a câmera. Digite o código do ingresso.',
      )
    }
  }

  function iniciarLeitura() {
    const detector = window.BarcodeDetector ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null
    const video = videoRef.current!
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    let ultimoQuadro = 0

    const ler = async (agora: number) => {
      if (!streamRef.current) return
      // ~8 leituras por segundo bastam e poupam bateria no celular.
      if (agora - ultimoQuadro > 120 && video.readyState === video.HAVE_ENOUGH_DATA && !ocupado.current) {
        ultimoQuadro = agora
        let valor: string | undefined
        try {
          if (detector) {
            valor = (await detector.detect(video))[0]?.rawValue
          } else {
            // jsQR lê uma versão reduzida do quadro: mais rápido e igualmente confiável.
            const escala = Math.min(1, 640 / video.videoWidth)
            canvas.width = video.videoWidth * escala
            canvas.height = video.videoHeight * escala
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
            const imagem = ctx.getImageData(0, 0, canvas.width, canvas.height)
            valor = jsQR(imagem.data, imagem.width, imagem.height, { inversionAttempts: 'dontInvert' })?.data
          }
        } catch {
          valor = undefined
        }

        if (valor) {
          const codigo = valor.trim()
          const { codigo: anterior, em } = ultimaLeitura.current
          if (codigo !== anterior || Date.now() - em > JANELA_REPETICAO) {
            ultimaLeitura.current = { codigo, em: Date.now() }
            void validar(codigo)
          }
        }
      }
      frameRef.current = requestAnimationFrame(ler)
    }
    frameRef.current = requestAnimationFrame(ler)
  }

  async function enviarCodigo(e: React.FormEvent) {
    e.preventDefault()
    const codigo = codigoDigitado.trim()
    if (!codigo) return
    await validar(codigo)
    setCodigoDigitado('')
  }

  const percentual = resumo?.confirmados ? Math.round((resumo.checkins / resumo.confirmados) * 100) : 0

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-4">
        {encerrado && (
          <p className="flex items-start gap-2 rounded-2xl border border-nect-coral/30 bg-nect-coral/10 px-4 py-3 text-sm text-nect-coral">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            Este evento já aconteceu. O check-in continua aberto para corrigir presenças.
          </p>
        )}

        {/* Câmera */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-nect-border bg-black sm:aspect-video">
          <video
            ref={videoRef}
            playsInline
            muted
            className={cn('size-full object-cover', camera !== 'ligada' && 'invisible')}
          />
          <canvas ref={canvasRef} className="hidden" />

          {camera === 'ligada' && (
            <>
              {/* Mira: só moldura, nada sobre o rosto/ingresso além das quinas. */}
              <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
                <div className="relative size-52 sm:size-60">
                  {['left-0 top-0 border-l-4 border-t-4 rounded-tl-2xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-2xl', 'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-2xl', 'bottom-0 right-0 border-b-4 border-r-4 rounded-br-2xl'].map((pos) => (
                    <span key={pos} className={cn('absolute size-10 border-nect-lilac', pos)} />
                  ))}
                  <span className="absolute inset-x-4 top-1/2 h-0.5 bg-nect-coral/80 shadow-[0_0_12px_2px_rgba(255,122,61,.6)] motion-safe:animate-pulse" />
                </div>
              </div>
              <button
                type="button"
                onClick={pararCamera}
                className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-nect-white backdrop-blur transition-colors hover:bg-black/80"
              >
                <CameraOff className="size-3.5" />
                Fechar câmera
              </button>
              {validando && (
                <span className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-nect-white">
                  <Loader2 className="size-3.5 animate-spin" />
                  Validando...
                </span>
              )}
            </>
          )}

          {camera !== 'ligada' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
              <span className="grid size-14 place-items-center rounded-2xl border border-nect-border bg-nect-card text-nect-violet">
                <Camera className="size-6" />
              </span>
              <p className="max-w-xs text-sm text-nect-gray">
                {camera === 'erro' ? erroCamera : 'Aponte a câmera para o QR Code do ingresso do participante.'}
              </p>
              <button
                type="button"
                onClick={ligarCamera}
                disabled={camera === 'iniciando'}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform hover:-translate-y-px disabled:opacity-60"
              >
                {camera === 'iniciando' ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
                {camera === 'erro' ? 'Tentar de novo' : 'Abrir câmera'}
              </button>
            </div>
          )}
        </div>

        {/* Resultado da última leitura */}
        <div aria-live="assertive">
          {resultado && <ResultadoCheckin resultado={resultado} />}
        </div>

        {/* Código digitado */}
        <form onSubmit={enviarCodigo} className="flex flex-col gap-2 sm:flex-row">
          <label className="flex flex-1 items-center gap-2 rounded-2xl border border-nect-border bg-nect-bg px-4 py-3 transition focus-within:border-nect-violet">
            <Keyboard className="size-4 shrink-0 text-nect-gray" />
            <span className="sr-only">Código do ingresso</span>
            <input
              value={codigoDigitado}
              onChange={(e) => setCodigoDigitado(e.target.value.toUpperCase())}
              placeholder="Ou digite o código (ex: K7QX 2M9P)"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={12}
              className="w-full min-w-0 bg-transparent font-mono text-sm tracking-widest text-nect-white outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-nect-gray"
            />
          </label>
          <button
            type="submit"
            disabled={!codigoDigitado.trim() || validando}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-nect-violet px-5 py-3 text-sm font-semibold text-nect-white transition-colors hover:bg-nect-violet/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {validando ? <Loader2 className="size-4 animate-spin" /> : <UserCheck className="size-4" />}
            Validar
          </button>
        </form>
      </div>

      {/* Lateral: progresso e últimas entradas */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-nect-border bg-nect-card/70 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-nect-gray">Presença</p>
          <p className="mt-2 font-heading text-3xl font-extrabold text-nect-white">
            {resumo ? resumo.checkins : '–'}
            <span className="text-lg font-bold text-nect-gray"> / {resumo ? resumo.confirmados : '–'}</span>
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5" role="progressbar" aria-valuenow={percentual} aria-valuemin={0} aria-valuemax={100} aria-label="Participantes presentes">
            <div className="h-full rounded-full bg-brand-gradient transition-[width] duration-500" style={{ width: `${percentual}%` }} />
          </div>
          <p className="mt-2 text-xs text-nect-gray">{percentual}% dos inscritos já entraram</p>
        </div>

        <div className="rounded-2xl border border-nect-border bg-nect-card/70 p-5">
          <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-nect-gray">
            <History className="size-3.5" />
            Últimas entradas
          </p>
          {historico.length === 0 ? (
            <p className="mt-3 text-sm text-nect-gray">As entradas validadas aqui aparecem nesta lista.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {historico.map((item) => (
                <li key={item.inscricaoId} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate text-nect-white">{item.usuario.name}</span>
                  <span className="shrink-0 tabular-nums text-xs text-nect-gray">{hora.format(new Date(item.checkinEm))}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  )
}

function ResultadoCheckin({ resultado }: { resultado: Resultado }) {
  if (resultado.tipo === 'erro') {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-nect-coral/40 bg-nect-coral/10 p-4 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 duration-200">
        <XCircle className="mt-0.5 size-6 shrink-0 text-nect-coral" />
        <div className="min-w-0">
          <p className="font-heading font-extrabold text-nect-white">Entrada recusada</p>
          <p className="text-sm text-nect-white/85">{resultado.mensagem}</p>
          <p className="mt-1 break-all font-mono text-xs text-nect-gray">{resultado.codigo}</p>
        </div>
      </div>
    )
  }

  const { dados } = resultado
  const repetido = resultado.tipo === 'repetido'

  return (
    <div
      key={`${dados.inscricaoId}-${repetido}`}
      className={cn(
        'flex items-start gap-3 rounded-2xl border p-4 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 duration-200',
        repetido ? 'border-nect-lilac/40 bg-nect-lilac/10' : 'border-nect-violet/50 bg-nect-violet/15',
      )}
    >
      {repetido ? (
        <AlertTriangle className="mt-0.5 size-6 shrink-0 text-nect-lilac" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-nect-violet" />
      )}
      <div className="min-w-0">
        <p className="font-heading font-extrabold text-nect-white">
          {repetido ? 'Este ingresso já foi usado' : 'Entrada liberada'}
        </p>
        <p className="truncate text-sm text-nect-white">{dados.usuario.name}</p>
        <p className="truncate text-xs text-nect-gray">
          {repetido ? `Check-in feito às ${hora.format(new Date(dados.checkinEm))}` : dados.usuario.email}
        </p>
      </div>
    </div>
  )
}
