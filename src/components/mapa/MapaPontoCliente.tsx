'use client'

import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { Coordenadas } from '@/lib/geo'
import { CENTRO_PADRAO, MAP_MAX_ZOOM, TILE_ATTRIBUTION, TILE_LABELS_URL, TILE_MAX_NATIVE_ZOOM, TILE_URL, iconeEvento, iconeVoce } from './leafletBase'

interface MapaPontoProps {
  ponto: Coordenadas | null
  /** Com onChange o mapa vira seletor: clicar (ou arrastar o pin) marca o local. */
  onChange?: (ponto: Coordenadas) => void
  voce?: Coordenadas | null
  zoom?: number
}

function Seguir({ ponto, zoom }: { ponto: Coordenadas | null; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    if (ponto) map.setView([ponto.lat, ponto.lng], Math.max(map.getZoom(), zoom))
  }, [map, ponto, zoom])
  return null
}

function Clique({ onChange }: { onChange: (ponto: Coordenadas) => void }) {
  useMapEvents({ click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

/** Um ponto só: o local no detalhe do evento, ou o seletor do formulário. */
export default function MapaPontoCliente({ ponto, onChange, voce, zoom = 15 }: MapaPontoProps) {
  const seletor = Boolean(onChange)

  return (
    <MapContainer
      maxZoom={MAP_MAX_ZOOM}
      center={ponto ? [ponto.lat, ponto.lng] : CENTRO_PADRAO}
      zoom={ponto ? zoom : 13}
      // No detalhe, a roda do mouse rola a página, não o mapa.
      scrollWheelZoom={seletor}
      className={seletor ? 'size-full cursor-crosshair' : 'size-full'}
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxNativeZoom={TILE_MAX_NATIVE_ZOOM} maxZoom={MAP_MAX_ZOOM} />
      <TileLayer url={TILE_LABELS_URL} maxNativeZoom={TILE_MAX_NATIVE_ZOOM} maxZoom={MAP_MAX_ZOOM} />
      <Seguir ponto={ponto} zoom={zoom} />
      {onChange && <Clique onChange={onChange} />}
      {voce && <Marker position={[voce.lat, voce.lng]} icon={iconeVoce} />}
      {ponto && (
        <Marker
          position={[ponto.lat, ponto.lng]}
          icon={iconeEvento({ ativo: true })}
          draggable={seletor}
          eventHandlers={
            onChange
              ? {
                  dragend: (e) => {
                    const { lat, lng } = e.target.getLatLng()
                    onChange({ lat, lng })
                  },
                }
              : undefined
          }
        />
      )}
    </MapContainer>
  )
}
