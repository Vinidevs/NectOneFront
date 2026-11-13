'use client'

import { useEffect, useMemo } from 'react'
import Link from 'next/link'
import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { ArrowRight, Calendar, MapPin } from 'lucide-react'
import type { EventData } from '@/api/events'
import { formatarDistancia, type Coordenadas } from '@/lib/geo'
import { rotuloPreco } from '@/lib/formatters'
import { routes } from '@/lib/routes'
import { CENTRO_PADRAO, MAP_MAX_ZOOM, TILE_ATTRIBUTION, TILE_LABELS_URL, TILE_MAX_NATIVE_ZOOM, TILE_URL, espalharSobrepostos, iconeEvento, iconeVoce } from './leafletBase'

const dataPopup = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

interface MapaEventosProps {
  eventos: EventData[]
  voce?: Coordenadas | null
  /** Raio do filtro "perto de mim", desenhado em volta de quem busca. */
  raioKm?: number | null
}

/** Enquadra todos os pins (e a pessoa) sempre que a lista muda. */
function Enquadrar({ pontos }: { pontos: [number, number][] }) {
  const map = useMap()
  const chave = pontos.map((p) => p.join(',')).join('|')

  useEffect(() => {
    if (pontos.length === 0) return
    if (pontos.length === 1) {
      map.setView(pontos[0], 14)
      return
    }
    map.fitBounds(L.latLngBounds(pontos), { padding: [48, 48], maxZoom: 15 })
    // `chave` resume os pontos: refazer o enquadramento só quando eles mudam.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave, map])

  return null
}

function Raio({ centro, km }: { centro: Coordenadas; km: number }) {
  const map = useMap()
  useEffect(() => {
    const circulo = L.circle([centro.lat, centro.lng], {
      radius: km * 1000,
      color: '#6c4df6',
      weight: 1,
      fillColor: '#6c4df6',
      fillOpacity: 0.06,
      dashArray: '4 6',
    }).addTo(map)
    return () => {
      circulo.remove()
    }
  }, [map, centro.lat, centro.lng, km])
  return null
}

export default function MapaEventosCliente({ eventos, voce, raioKm }: MapaEventosProps) {
  const marcadores = useMemo(() => espalharSobrepostos(eventos), [eventos])
  const agora = Date.now()
  const pontos = useMemo(() => {
    const lista = marcadores.map((m) => m.posicao)
    if (voce) lista.push([voce.lat, voce.lng])
    return lista
  }, [marcadores, voce])

  return (
    <MapContainer
      maxZoom={MAP_MAX_ZOOM}
      center={voce ? [voce.lat, voce.lng] : CENTRO_PADRAO}
      zoom={13}
      scrollWheelZoom
      className="size-full"
      attributionControl
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxNativeZoom={TILE_MAX_NATIVE_ZOOM} maxZoom={MAP_MAX_ZOOM} />
      <TileLayer url={TILE_LABELS_URL} maxNativeZoom={TILE_MAX_NATIVE_ZOOM} maxZoom={MAP_MAX_ZOOM} />
      <Enquadrar pontos={pontos} />
      {voce && raioKm ? <Raio centro={voce} km={raioKm} /> : null}
      {voce && (
        <Marker position={[voce.lat, voce.lng]} icon={iconeVoce} zIndexOffset={1000}>
          <Popup>
            <p className="p-4 text-sm font-semibold">Você está aqui</p>
          </Popup>
        </Marker>
      )}

      {marcadores.map(({ item: evento, posicao }) => (
        <Marker
          key={evento.id}
          position={posicao}
          icon={iconeEvento({ apagado: new Date(evento.dataHora).getTime() < agora })}
          title={evento.titulo}
        >
          <Popup>
            <div className="overflow-hidden rounded-[18px]">
              <div className="space-y-2 p-4">
                <span className="inline-block rounded-full bg-nect-violet/15 px-2.5 py-0.5 text-[11px] font-semibold text-nect-lilac">
                  {evento.categoria}
                </span>
                <p className="font-heading text-base font-extrabold leading-snug text-nect-white">{evento.titulo}</p>
                <p className="flex items-center gap-1.5 text-xs text-nect-gray">
                  <Calendar className="size-3.5 text-nect-violet" />
                  <span className="first-letter:uppercase">{dataPopup.format(new Date(evento.dataHora))}</span>
                </p>
                <p className="flex items-start gap-1.5 text-xs text-nect-gray">
                  <MapPin className="mt-px size-3.5 shrink-0 text-nect-violet" />
                  <span>
                    {evento.endereco ?? evento.local}
                    {evento.distanciaKm != null && (
                      <span className="block whitespace-nowrap font-semibold text-nect-lilac">
                        a {formatarDistancia(evento.distanciaKm)} de você
                      </span>
                    )}
                  </span>
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-nect-border px-4 py-3">
                <span className={`text-sm font-semibold ${evento.gratuito ? 'text-nect-coral' : 'text-nect-white'}`}>
                  {rotuloPreco(evento)}
                </span>
                <Link
                  href={routes.eventos.detalhe(evento.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-brand-gradient px-3 py-1.5 text-xs font-semibold !text-nect-white"
                >
                  Ver evento
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
