'use client'

import dynamic from 'next/dynamic'

/**
 * O Leaflet mexe em `window` ao carregar, então os mapas só existem no
 * navegador (ssr: false) e chegam num pedaço de JS separado: quem nunca abre
 * a vista de mapa não baixa a biblioteca.
 */
function CarregandoMapa() {
  return <div className="size-full animate-pulse bg-white/5" />
}

export const MapaEventos = dynamic(() => import('./MapaEventosCliente'), { ssr: false, loading: CarregandoMapa })
export const MapaPonto = dynamic(() => import('./MapaPontoCliente'), { ssr: false, loading: CarregandoMapa })
