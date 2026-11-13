'use client'

import { useState } from 'react'
import { Loader2, LocateFixed, MapPinned, Search, Trash2 } from 'lucide-react'
import { MapaPonto } from '@/components/mapa'
import { useToast } from '@/components/ui/ToastProvider'
import { useLocalizacao, type Coordenadas } from '@/lib/geo'

interface LocalNoMapaFieldProps {
  valor: Coordenadas | null
  onChange: (valor: Coordenadas | null) => void
  /** Endereço e cidade já digitados, usados na busca do ponto. */
  endereco: string
  cidade: string
}

/**
 * Onde o evento acontece, no mapa. O ponto alimenta o "perto de mim", a
 * ordenação por distância, o mapa da vitrine e o "Como chegar". Três jeitos
 * de marcar: buscar pelo endereço digitado (OpenStreetMap), usar a localização
 * de quem está cadastrando ou clicar/arrastar o pin.
 */
export function LocalNoMapaField({ valor, onChange, endereco, cidade }: LocalNoMapaFieldProps) {
  const { addToast } = useToast()
  const { pedir } = useLocalizacao()
  const [buscando, setBuscando] = useState<'endereco' | 'gps' | null>(null)

  async function buscarEndereco() {
    const consulta = [endereco, cidade].filter((parte) => parte.trim()).join(', ')
    if (!consulta) {
      addToast({ type: 'error', title: 'Preencha o endereço', description: 'Digite o endereço e a cidade para localizar no mapa.' })
      return
    }

    setBuscando('endereco')
    try {
      const url = new URL('https://nominatim.openstreetmap.org/search')
      url.search = new URLSearchParams({ q: consulta, format: 'jsonv2', limit: '1', countrycodes: 'br', 'accept-language': 'pt-BR' }).toString()
      const resposta = await fetch(url)
      const [lugar] = (await resposta.json()) as { lat: string; lon: string }[]
      if (!lugar) {
        addToast({
          type: 'error',
          title: 'Endereço não encontrado no mapa',
          description: 'Confira a grafia ou marque o local clicando no mapa.',
        })
        return
      }
      onChange({ lat: Number(lugar.lat), lng: Number(lugar.lon) })
    } catch {
      addToast({ type: 'error', title: 'Não foi possível buscar o endereço', description: 'Marque o local clicando no mapa.' })
    } finally {
      setBuscando(null)
    }
  }

  async function usarMinhaLocalizacao() {
    setBuscando('gps')
    const atual = await pedir()
    setBuscando(null)
    if (atual) onChange(atual)
    else addToast({ type: 'error', title: 'Localização indisponível', description: 'Libere a localização no navegador ou marque no mapa.' })
  }

  const botao =
    'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-nect-border bg-white/5 px-3.5 py-2 text-xs font-semibold text-nect-white transition-colors hover:bg-white/10 disabled:cursor-wait disabled:opacity-60'

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={buscarEndereco} disabled={buscando !== null} className={botao}>
          {buscando === 'endereco' ? <Loader2 className="size-3.5 animate-spin" /> : <Search className="size-3.5 text-nect-violet" />}
          Localizar pelo endereço
        </button>
        <button type="button" onClick={usarMinhaLocalizacao} disabled={buscando !== null} className={botao}>
          {buscando === 'gps' ? <Loader2 className="size-3.5 animate-spin" /> : <LocateFixed className="size-3.5 text-nect-violet" />}
          Estou no local
        </button>
        {valor && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-nect-coral transition-colors hover:bg-nect-coral/10"
          >
            <Trash2 className="size-3.5" />
            Tirar do mapa
          </button>
        )}
      </div>

      <div className="relative h-64 overflow-hidden rounded-xl border border-nect-border">
        <MapaPonto ponto={valor} onChange={onChange} />
        {!valor && (
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[1000] flex items-center gap-2 rounded-xl border border-nect-border bg-nect-card/95 px-3 py-2 text-xs text-nect-gray">
            <MapPinned className="size-4 shrink-0 text-nect-violet" />
            Clique no mapa para marcar onde o evento acontece.
          </div>
        )}
      </div>
      <p className="text-[11px] leading-relaxed text-nect-gray">
        {valor
          ? 'Arraste o pin para ajustar. Com o local marcado, o evento aparece no mapa e no filtro "perto de mim".'
          : 'Opcional, mas eventos com local marcado aparecem para quem busca por perto.'}
      </p>
    </div>
  )
}
