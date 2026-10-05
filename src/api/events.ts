import { http } from './http'

export interface EventOrganizer {
  id: string
  name: string
  email: string
}

export interface Event {
  id: string
  titulo: string
  descricao: string
  categoria: string
  dataHora: string
  local: string
  capacidade: number | null
  imagemCapa: string | null
  contadorVisualizacoes: number
  organizadorId: string
  organizador: EventOrganizer
  createdAt: string
  updatedAt: string
}

export function getEventById(id: string) {
  return http.get<Event>(`/events/${id}`)
}
export interface EventPayload {
  titulo: string
  descricao: string
  categoria: string
  dataHora: string
  local: string
  capacidade?: number
  imagemCapa?: string
}

export function createEvent(payload: EventPayload) {
  return http.post<Event>('/events', payload)
}

export function updateEvent(id: string, payload: Partial<EventPayload>) {
  return http.put<Event>(`/events/${id}`, payload)
}