import axios from 'axios'
import { http } from './http'
import type { EventData } from './events'

export type RegistrationStatus = 'CONFIRMADA' | 'CANCELADA'

/** Resposta de POST /events/:id/register (201). */
export interface RegistrationData {
  id: string
  eventoId: string
  usuarioId: string
  status: RegistrationStatus
  createdAt: string
}

/** Item de GET /users/me/registrations: a inscrição com o evento completo embutido. */
export interface MyRegistration {
  id: string
  status: RegistrationStatus
  createdAt: string
  evento: EventData
}

export interface Participant {
  id: string
  status: RegistrationStatus
  createdAt: string
  usuario: { id: string; name: string; email: string }
}

interface Paginated<T> {
  data: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface ParticipantsResponse extends Paginated<Participant> {
  evento: { id: string; titulo: string; dataHora: string; capacidade: number | null }
}

export interface MyRegistrationsParams {
  page?: number
  pageSize?: number
  status?: 'confirmada' | 'cancelada'
  periodo?: 'futuros' | 'passados'
}

export function registerForEvent(eventId: string) {
  return http.post<RegistrationData>(`/events/${eventId}/register`)
}

export function cancelRegistration(eventId: string) {
  return http.delete<void>(`/events/${eventId}/register`)
}

export function listMyRegistrations(params: MyRegistrationsParams = {}) {
  return http.get<Paginated<MyRegistration>>('/users/me/registrations', { params })
}

export function listParticipants(eventId: string, params: { page?: number; pageSize?: number } = {}) {
  return http.get<ParticipantsResponse>(`/events/${eventId}/participants`, { params })
}

/**
 * Motivo de recusa do POST /events/:id/register, para o botão reagir além do
 * toast (ex: virar "Vagas esgotadas" sem precisar recarregar a página).
 */
export type RegistrationFailure = 'duplicada' | 'esgotada' | 'outro'

interface RegistrationErrorResponse {
  message?: unknown
}

export function registrationFailure(error: unknown): RegistrationFailure {
  if (!axios.isAxiosError<RegistrationErrorResponse>(error) || error.response?.status !== 409) {
    return 'outro'
  }
  const message = String(error.response?.data?.message ?? '').toLowerCase()
  if (message.includes('inscrit')) return 'duplicada'
  if (message.includes('vaga') || message.includes('lotad')) return 'esgotada'
  return 'outro'
}

/** Mensagem amigável para os toasts de inscrição/cancelamento. */
export function getRegistrationErrorMessage(error: unknown): string {
  const motivo = registrationFailure(error)
  if (motivo === 'duplicada') return 'Você já está inscrito neste evento.'
  if (motivo === 'esgotada') return 'As vagas para este evento esgotaram.'

  if (axios.isAxiosError<RegistrationErrorResponse>(error)) {
    if (!error.response) return 'Sem conexão com o servidor. Tente novamente.'
    if (error.response.status === 404) return 'Evento ou inscrição não encontrados.'
    const message = error.response.data?.message
    if (typeof message === 'string' && message) return message
  }

  return 'Não foi possível concluir a operação. Tente novamente.'
}
