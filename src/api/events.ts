import { http } from './http'

export interface EventoOrganizador {
  id: string
  name: string
  email: string
}

export interface EventoComunidade {
  id: string
  nome: string
}

export type EventStatus = 'published' | 'draft'

/**
 * Formato devolvido pelo backend em GET /events, GET /events/mine, GET /events/:id,
 * POST /events e PUT /events/:id — o Prisma inclui sempre o organizador.
 *
 * `local` é a cidade/UF (o que a listagem filtra); `endereco` é o logradouro
 * completo. `preco` chega como número (o backend converte o Decimal).
 */
export interface EventData {
  id: string
  titulo: string
  descricao: string
  categoria: string
  dataHora: string
  local: string
  endereco: string | null
  capacidade: number | null
  imagemCapa: string | null
  gratuito: boolean
  preco: number | null
  tags: string[]
  status: EventStatus
  contadorVisualizacoes: number
  organizadorId: string
  organizador: EventoOrganizador
  comunidadeId: string | null
  /** Resumo da comunidade (id e nome) quando o evento está vinculado a uma. */
  comunidade: EventoComunidade | null
  createdAt: string
  updatedAt: string
  /** Só nas listagens (GET /events e /events/mine): inscritos confirmados e média das avaliações. */
  inscritos?: number
  avaliacaoMedia?: number | null
  totalAvaliacoes?: number
}

/** Ingresso de quem está logado e inscrito (vai no QR Code da entrada). */
export interface MeuIngresso {
  codigoCheckin: string
  checkinEm: string | null
}

/**
 * GET /events/:id manda também o resumo de inscrições. `isRegistered` só é true
 * quando a requisição leva o token de quem está inscrito; `vagasRestantes` é
 * null quando o evento não tem capacidade definida.
 */
export interface EventDetailData extends EventData {
  inscritos: number
  vagasRestantes: number | null
  isRegistered: boolean
  /** O evento já aconteceu (data no passado). */
  encerrado: boolean
  avaliacaoMedia: number | null
  totalAvaliacoes: number
  meuIngresso: MeuIngresso | null
  /** Inscrito em evento que já aconteceu: pode avaliar (ou editar a avaliação). */
  podeAvaliar: boolean
  minhaAvaliacao: { nota: number; comentario: string | null } | null
}

export interface ListEventsParams {
  page?: number
  pageSize?: number
  categoria?: string
  local?: string
  search?: string
  dataInicio?: string
  dataFim?: string
  /** futuros: a partir de agora (mais próximo primeiro); passados: já aconteceram (mais recente primeiro). */
  periodo?: 'futuros' | 'passados'
}

export interface ListEventsResponse {
  data: EventData[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

/** Campos aceitos por POST /events (ver createEventSchema no backend). */
export interface EventPayload {
  titulo: string
  descricao: string
  categoria: string
  dataHora: string
  local: string
  endereco?: string
  capacidade?: number
  imagemCapa?: string | null
  gratuito?: boolean
  preco?: number
  tags?: string[]
  status?: EventStatus
  /** null no PUT desvincula o evento da comunidade. */
  comunidadeId?: string | null
}

/** Erros por campo devolvidos pelo backend quando o Zod recusa o payload. */
export type EventFieldIssues = Partial<Record<keyof EventPayload, string[]>>

export function listEvents(params: ListEventsParams = {}) {
  return http.get<ListEventsResponse>('/events', { params })
}

/** Cidades com evento publicado, para o filtro de local. */
export function listEventLocations() {
  return http.get<string[]>('/events/locations')
}

export function listMyEvents(params: ListEventsParams = {}) {
  return http.get<ListEventsResponse>('/events/mine', { params })
}

export function getEventById(id: string) {
  return http.get<EventDetailData>(`/events/${id}`)
}

export function createEvent(payload: EventPayload) {
  return http.post<EventData>('/events', payload)
}

export function updateEvent(id: string, payload: Partial<EventPayload>) {
  return http.put<EventData>(`/events/${id}`, payload)
}

export function deleteEvent(id: string) {
  return http.delete<void>(`/events/${id}`)
}
