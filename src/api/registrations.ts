import axios from 'axios'
import { http } from './http'
import type { EventData } from './events'

export type RegistrationStatus = 'CONFIRMADA' | 'CANCELADA' | 'LISTA_ESPERA' | 'PENDENTE_PAGAMENTO'

/** Resposta de POST /events/:id/register (201). */
export interface RegistrationData {
  id: string
  eventoId: string
  usuarioId: string
  status: RegistrationStatus
  createdAt: string
  codigoCheckin: string
  checkinEm: string | null
  /** Evento pago: fatura da Asaas onde a pessoa paga (Pix, cartão ou boleto). */
  checkoutUrl?: string | null
}

/** Item de GET /users/me/registrations: a inscrição com o evento completo embutido. */
export interface MyRegistration {
  id: string
  status: RegistrationStatus
  createdAt: string
  /** Código do ingresso: vai no QR Code e pode ser digitado na entrada. */
  codigoCheckin: string
  checkinEm: string | null
  /** Pagamento pendente: link da fatura da Asaas. */
  checkoutUrl: string | null
  /** Valor pago pelo ingresso (eventos pagos). */
  valorPago: number | null
  /** Só para quem está na lista de espera (1 = próximo a ser chamado). */
  posicaoNaFila: number | null
  minhaAvaliacao: { nota: number; comentario: string | null } | null
  podeAvaliar: boolean
  evento: EventData
}

export interface Participant {
  id: string
  status: RegistrationStatus
  createdAt: string
  checkinEm: string | null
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
  /** Totais do evento inteiro, independentes da busca e da página. */
  resumo: { confirmados: number; checkins: number }
}

/** Resposta do check-in. `jaRealizado` = a pessoa já tinha entrado antes. */
export interface CheckinResult {
  inscricaoId: string
  checkinEm: string
  jaRealizado: boolean
  usuario: { id: string; name: string; email: string }
}

export interface MyRegistrationsParams {
  page?: number
  pageSize?: number
  /** Um status ou vários separados por vírgula ("confirmada,lista_espera"). */
  status?: string
  periodo?: 'futuros' | 'passados'
}

/** `cpf` só é exigido em evento pago, na primeira compra (a Asaas pede para emitir a cobrança). */
export function registerForEvent(eventId: string, cpf?: string) {
  return http.post<RegistrationData>(`/events/${eventId}/register`, cpf ? { cpf } : {})
}

/** O backend recusou a inscrição paga porque falta (ou é inválido) o CPF. */
export function cpfNecessario(error: unknown): string | null {
  if (!axios.isAxiosError<{ message?: string; issues?: Record<string, string[]> }>(error)) return null
  if (error.response?.status !== 400) return null
  const data = error.response.data
  const campo = data?.issues?.cpf
  return campo ? String(data?.message ?? campo[0]) : null
}

export function cancelRegistration(eventId: string) {
  return http.delete<void>(`/events/${eventId}/register`)
}

export function joinWaitlist(eventId: string) {
  return http.post<RegistrationData & { posicaoNaFila: number }>(`/events/${eventId}/waitlist`)
}

export function leaveWaitlist(eventId: string) {
  return http.delete<void>(`/events/${eventId}/waitlist`)
}

export function listMyRegistrations(params: MyRegistrationsParams = {}) {
  return http.get<Paginated<MyRegistration>>('/users/me/registrations', { params })
}

export function listParticipants(
  eventId: string,
  params: { page?: number; pageSize?: number; busca?: string } = {},
) {
  return http.get<ParticipantsResponse>(`/events/${eventId}/participants`, { params })
}

/** Check-in pelo código do ingresso (QR ou digitado) ou pelo id da inscrição. */
export function checkin(eventId: string, dados: { codigo: string } | { inscricaoId: string }) {
  return http.post<CheckinResult>(`/events/${eventId}/checkin`, dados)
}

export function undoCheckin(eventId: string, inscricaoId: string) {
  return http.delete<Omit<CheckinResult, 'jaRealizado'>>(`/events/${eventId}/checkin/${inscricaoId}`)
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
