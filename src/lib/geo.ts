'use client'

import { useCallback, useEffect, useState } from 'react'

export interface Coordenadas {
  lat: number
  lng: number
}

const CHAVE = 'nectone:localizacao'
/** A localização guardada vale por 6 horas; depois disso pede de novo ao navegador. */
const VALIDADE = 6 * 60 * 60 * 1000

type EstadoLocalizacao = 'inativa' | 'buscando' | 'ativa' | 'negada' | 'indisponivel'

function lerGuardada(): Coordenadas | null {
  try {
    const bruto = window.localStorage.getItem(CHAVE)
    if (!bruto) return null
    const salvo = JSON.parse(bruto) as Coordenadas & { em: number }
    return Date.now() - salvo.em < VALIDADE ? { lat: salvo.lat, lng: salvo.lng } : null
  } catch {
    return null
  }
}

/**
 * Localização de quem usa, pelo GPS/Wi-Fi do navegador. Só pede permissão
 * quando a pessoa aciona (botão "Perto de mim"); depois disso fica guardada
 * por algumas horas para a vitrine já abrir com as distâncias.
 */
export function useLocalizacao() {
  const [coordenadas, setCoordenadas] = useState<Coordenadas | null>(null)
  const [estado, setEstado] = useState<EstadoLocalizacao>('inativa')

  useEffect(() => {
    const guardada = lerGuardada()
    if (guardada) {
      setCoordenadas(guardada)
      setEstado('ativa')
    }
  }, [])

  const pedir = useCallback(
    () =>
      new Promise<Coordenadas | null>((resolve) => {
        if (!('geolocation' in navigator)) {
          setEstado('indisponivel')
          resolve(null)
          return
        }
        setEstado('buscando')
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => {
            const atual = { lat: coords.latitude, lng: coords.longitude }
            setCoordenadas(atual)
            setEstado('ativa')
            try {
              window.localStorage.setItem(CHAVE, JSON.stringify({ ...atual, em: Date.now() }))
            } catch {
              // Sem storage (aba anônima, bloqueio): segue funcionando nesta visita.
            }
            resolve(atual)
          },
          (erro) => {
            setEstado(erro.code === erro.PERMISSION_DENIED ? 'negada' : 'indisponivel')
            resolve(null)
          },
          { enableHighAccuracy: false, timeout: 10_000, maximumAge: 5 * 60 * 1000 },
        )
      }),
    [],
  )

  const esquecer = useCallback(() => {
    setCoordenadas(null)
    setEstado('inativa')
    try {
      window.localStorage.removeItem(CHAVE)
    } catch {
      // nada a limpar
    }
  }, [])

  return { coordenadas, estado, pedir, esquecer }
}

/** Distância em linha reta (Haversine), em km. Mesmo cálculo do backend. */
export function distanciaEntre(a: Coordenadas, b: Coordenadas) {
  const rad = (g: number) => (g * Math.PI) / 180
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** "350 m", "2,4 km", "38 km". */
export function formatarDistancia(km: number) {
  if (km < 1) return `${Math.max(Math.round((km * 1000) / 50) * 50, 50)} m`
  return `${km.toLocaleString('pt-BR', { maximumFractionDigits: km < 10 ? 1 : 0 })} km`
}

/** Rota até o evento no Google Maps (abre o app no celular). */
export function linkComoChegar(evento: { latitude: number | null; longitude: number | null; endereco: string | null; local: string }) {
  const destino =
    evento.latitude !== null && evento.longitude !== null
      ? `${evento.latitude},${evento.longitude}`
      : [evento.endereco, evento.local].filter(Boolean).join(', ')
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`
}
