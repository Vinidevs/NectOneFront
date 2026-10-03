import { http } from './http'

export interface EventoOrganizador {
  id: string
  name: string
  email: string
}

export interface EventData {
  id: string
  titulo: string
  descricao?: string
  categoria: string
  dataHora: string
  local: string
  capacidade?: number
  imagemCapa?: string | null
  contadorVisualizacoes?: number
  organizador?: EventoOrganizador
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

export function listEvents(params: ListEventsParams = {}) {
  return http.get<ListEventsResponse>('/events', { params })
}

export function listMyEvents(params: ListEventsParams = {}) {
  return http.get<ListEventsResponse>('/events/mine', { params })
}

export function deleteEvent(id: string) {
  return http.delete<void>(`/events/${id}`)
}
