'use client'

import { useCallback, useEffect, useId, useRef, useState, type DragEvent } from 'react'
import { createPortal } from 'react-dom'
import Cropper, { type Area } from 'react-easy-crop'
import { ImagePlus, Loader2, RefreshCw, Trash2, Upload, X, ZoomIn, ZoomOut } from 'lucide-react'
import { uploadImage } from '@/api/uploads'
import { useToast } from '@/components/ui/ToastProvider'
import { lerErroDaApi } from '@/lib/apiError'
import { capaBackground } from '@/lib/capa'
import { cn } from '@/lib/utils'

const TIPOS_ACEITOS = ['image/jpeg', 'image/png', 'image/webp']
// O arquivo original pode ser grande: o que sobe é o recorte reduzido (bem abaixo dos 5 MB do back).
const TAMANHO_MAXIMO_ORIGINAL = 15 * 1024 * 1024

interface ImageCropFieldProps {
  id?: string
  /** URL atual da imagem ('' quando não há). */
  value: string
  onChange: (url: string) => void
  /** Largura/altura da capa (ex: 2 para 2:1). */
  aspect: number
  /** Classe `aspect-[...]` equivalente, para a prévia ter o mesmo formato do card. */
  aspectClass: string
  /** Largura em px da imagem gerada; a altura sai da proporção. */
  outputWidth: number
  hasError?: boolean
  onUploadingChange?: (enviando: boolean) => void
}

/** Recorta a área escolhida num canvas do tamanho final e devolve um JPEG. */
async function recortar(src: string, area: Area, larguraSaida: number, aspect: number): Promise<Blob> {
  const imagem = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

  // Não amplia além da resolução do recorte original (evita imagem borrada e pesada).
  const largura = Math.round(Math.min(larguraSaida, area.width))
  const altura = Math.round(largura / aspect)

  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas indisponível')
  ctx.imageSmoothingQuality = 'high'
  // Fundo neutro para PNG com transparência não virar preto no JPEG.
  ctx.fillStyle = '#18171d'
  ctx.fillRect(0, 0, largura, altura)
  ctx.drawImage(imagem, area.x, area.y, area.width, area.height, 0, 0, largura, altura)

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Falha ao gerar a imagem'))), 'image/jpeg', 0.86),
  )
}

/**
 * Campo de capa: escolher (clique ou arrastar) → recortar na proporção exata do
 * card → enviar para POST /uploads/images. O formulário só guarda o URL devolvido.
 */
export function ImageCropField({
  id,
  value,
  onChange,
  aspect,
  aspectClass,
  outputWidth,
  hasError,
  onUploadingChange,
}: ImageCropFieldProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const { addToast } = useToast()

  const [origem, setOrigem] = useState<string | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [area, setArea] = useState<Area | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [arrastando, setArrastando] = useState(false)

  useEffect(() => onUploadingChange?.(enviando), [enviando, onUploadingChange])

  // Libera o objectURL do arquivo escolhido quando o modal fecha.
  useEffect(() => {
    if (!origem) return
    return () => URL.revokeObjectURL(origem)
  }, [origem])

  function abrirArquivo(arquivo: File | undefined) {
    if (!arquivo) return
    if (!TIPOS_ACEITOS.includes(arquivo.type)) {
      addToast({ type: 'error', title: 'Formato não suportado', description: 'Use uma imagem JPG, PNG ou WebP.' })
      return
    }
    if (arquivo.size > TAMANHO_MAXIMO_ORIGINAL) {
      addToast({ type: 'error', title: 'Imagem muito grande', description: 'Escolha um arquivo de até 15 MB.' })
      return
    }
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setOrigem(URL.createObjectURL(arquivo))
  }

  const fechar = useCallback(() => {
    if (enviando) return
    setOrigem(null)
    if (inputRef.current) inputRef.current.value = ''
  }, [enviando])

  async function confirmar() {
    if (!origem || !area) return
    setEnviando(true)
    try {
      const blob = await recortar(origem, area, outputWidth, aspect)
      const url = await uploadImage(blob)
      onChange(url)
      setOrigem(null)
      if (inputRef.current) inputRef.current.value = ''
    } catch (error) {
      const { message, semConexao } = lerErroDaApi(error)
      addToast({
        type: 'error',
        title: 'Não foi possível enviar a imagem',
        description: semConexao ? 'Sem conexão com o servidor. Tente novamente.' : (message ?? 'Tente novamente.'),
      })
    } finally {
      setEnviando(false)
    }
  }

  // ESC fecha e o fundo não rola enquanto o recorte está aberto.
  useEffect(() => {
    if (!origem) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && fechar()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [origem, fechar])

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setArrastando(false)
    abrirArquivo(e.dataTransfer.files?.[0])
  }

  return (
    <>
      <input
        ref={inputRef}
        id={id ?? inputId}
        type="file"
        accept={TIPOS_ACEITOS.join(',')}
        className="sr-only"
        onChange={(e) => abrirArquivo(e.target.files?.[0])}
      />

      {value ? (
        <div
          className={cn(
            'group relative w-full overflow-hidden rounded-[20px] border bg-cover bg-center',
            aspectClass,
            hasError ? 'border-nect-coral' : 'border-nect-border',
          )}
          style={{ backgroundImage: capaBackground(value) }}
        >
          <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-nect-bg/90 to-transparent p-3 pt-10">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-nect-bg/70 px-3.5 py-2 text-xs font-semibold text-nect-white backdrop-blur transition-colors duration-200 hover:bg-nect-bg"
            >
              <RefreshCw className="size-3.5" />
              Trocar
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-nect-coral/30 bg-nect-bg/70 px-3.5 py-2 text-xs font-semibold text-nect-coral backdrop-blur transition-colors duration-200 hover:bg-nect-coral/15"
            >
              <Trash2 className="size-3.5" />
              Remover
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={id ?? inputId}
          onDragOver={(e) => {
            e.preventDefault()
            setArrastando(true)
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={onDrop}
          className={cn(
            'relative flex w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[20px] border border-dashed px-4 text-center transition-colors duration-200',
            aspectClass,
            arrastando
              ? 'border-nect-violet bg-nect-violet/10'
              : hasError
                ? 'border-nect-coral bg-nect-bg'
                : 'border-nect-border bg-nect-bg hover:border-nect-violet/60 hover:bg-nect-violet/5',
          )}
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-nect-violet/15 text-nect-lilac">
            <ImagePlus className="size-5" />
          </span>
          <span className="text-sm font-semibold text-nect-white">
            {arrastando ? 'Solte a imagem aqui' : 'Arraste uma imagem ou clique para escolher'}
          </span>
          <span className="text-xs text-nect-gray">JPG, PNG ou WebP · você ajusta o enquadramento em seguida</span>
        </label>
      )}

      {origem &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 backdrop-blur-sm motion-safe:animate-in motion-safe:fade-in duration-200 sm:items-center sm:p-6"
            onClick={fechar}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${inputId}-titulo`}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-t-3xl border border-nect-border bg-nect-card shadow-2xl motion-safe:animate-in motion-safe:slide-in-from-bottom-4 duration-300 sm:rounded-3xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-nect-border px-5 py-4">
                <div>
                  <h2 id={`${inputId}-titulo`} className="font-heading text-base font-extrabold text-nect-white">
                    Ajustar capa
                  </h2>
                  <p className="text-xs text-nect-gray">Arraste para enquadrar. É assim que ela aparece nos cards.</p>
                </div>
                <button
                  type="button"
                  onClick={fechar}
                  disabled={enviando}
                  aria-label="Fechar"
                  className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-nect-gray transition-colors hover:bg-white/5 hover:text-nect-white disabled:cursor-not-allowed"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="relative h-[46vh] min-h-64 bg-nect-bg sm:h-[420px]">
                <Cropper
                  image={origem}
                  crop={crop}
                  zoom={zoom}
                  maxZoom={4}
                  aspect={aspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_, pixels) => setArea(pixels)}
                  showGrid
                  objectFit="cover"
                  style={{ cropAreaStyle: { border: '2px solid rgba(250,250,252,.9)', borderRadius: 16 } }}
                />
              </div>

              <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex flex-1 items-center gap-3 text-nect-gray">
                  <ZoomOut className="size-4 shrink-0" />
                  <span className="sr-only">Zoom</span>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    step={0.01}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full cursor-pointer accent-nect-violet"
                  />
                  <ZoomIn className="size-4 shrink-0" />
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={fechar}
                    disabled={enviando}
                    className="flex-1 cursor-pointer rounded-full border border-nect-border px-5 py-2.5 text-sm font-semibold text-nect-gray transition-colors duration-200 hover:text-nect-white disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={confirmar}
                    disabled={enviando || !area}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/25 transition-transform duration-200 hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-70 sm:flex-none"
                  >
                    {enviando ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                    {enviando ? 'Enviando...' : 'Usar imagem'}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
