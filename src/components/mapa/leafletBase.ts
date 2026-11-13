import L from 'leaflet'

/**
 * Base cinza-escura da Esri, que não exige chave de API (a dark_all da CARTO
 * passou a exigir e mostra marca d'água). A camada de referência traz os nomes
 * de ruas e bairros por cima. Os tiles nativos vão até o zoom 16; acima disso
 * o Leaflet amplia o último nível.
 */
export const TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
export const TILE_LABELS_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
export const TILE_ATTRIBUTION =
  'Tiles &copy; <a href="https://www.esri.com/">Esri</a>, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
export const TILE_MAX_NATIVE_ZOOM = 16
export const MAP_MAX_ZOOM = 18

/** Centro padrão quando não há evento nem localização: Sobral, CE. */
export const CENTRO_PADRAO: [number, number] = [-3.6881, -40.3497]

export function iconeEvento({ ativo = false, apagado = false } = {}) {
  return L.divIcon({
    className: '',
    html: `<div class="nect-pin${ativo ? ' nect-pin--ativo' : ''}${apagado ? ' nect-pin--apagado' : ''}"><span></span></div>`,
    iconSize: [34, 34],
    // A ponta da gota (canto inferior esquerdo girado) cai no ponto.
    iconAnchor: [17, 40],
    popupAnchor: [0, -38],
  })
}

export const iconeVoce = L.divIcon({
  className: '',
  html: '<div class="nect-voce"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

/**
 * Eventos no mesmo endereço (ex: vários no campus) ficariam empilhados num pin
 * só. Os repetidos ganham um deslocamento pequeno em círculo (~30 m).
 */
export function espalharSobrepostos<T extends { latitude: number | null; longitude: number | null }>(itens: T[]) {
  const vistos = new Map<string, number>()
  return itens
    .filter((item) => item.latitude !== null && item.longitude !== null)
    .map((item) => {
      const chave = `${item.latitude!.toFixed(4)},${item.longitude!.toFixed(4)}`
      const n = vistos.get(chave) ?? 0
      vistos.set(chave, n + 1)
      if (n === 0) return { item, posicao: [item.latitude!, item.longitude!] as [number, number] }
      const angulo = (n * 2 * Math.PI) / 6
      const raio = 0.00028 * Math.ceil(n / 6)
      return {
        item,
        posicao: [item.latitude! + raio * Math.sin(angulo), item.longitude! + raio * Math.cos(angulo)] as [number, number],
      }
    })
}
