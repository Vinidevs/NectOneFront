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
  // 👇 Novos campos de comunidade
  comunidadeId: string | null
  comunidade: EventoComunidade | null
  // 👆
  createdAt: string
  updatedAt: string
}

export interface EventDetailData extends EventData {
  inscritos: number
  vagasRestantes: number | null
  isRegistered: boolean
}

export interface ListEventsParams {
  page?: number
  pageSize?: number
  categoria?: string
  local?: string
  search?: string
  dataInicio?: string
  dataFim?: string
}

export interface ListEventsResponse {
  data: EventData[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface EventPayload {
  titulo: string
  descricao: string
  categoria: string
  dataHora: string
  local: string
  endereco?: string
  capacidade?: number
  imagemCapa?: string
  gratuito?: boolean
  preco?: number
  tags?: string[]
  status?: EventStatus
  // 👇 Novo campo
  comunidadeId?: string | null
  // 👆
}

export type EventFieldIssues = Partial<Record<keyof EventPayload, string[]>>

export function listEvents(params: ListEventsParams = {}) {
  return http.get<ListEventsResponse>('/events', { params })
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