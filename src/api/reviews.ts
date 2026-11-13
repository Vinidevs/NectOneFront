import { http } from './http'

export interface Review {
  id: string
  eventoId: string
  usuarioId: string
  nota: number
  comentario: string | null
  createdAt: string
  updatedAt: string
  usuario: { id: string; name: string }
}

export interface ReviewSummary {
  media: number | null
  total: number
  distribuicao: Record<'1' | '2' | '3' | '4' | '5', number>
}

export interface ReviewsResponse {
  data: Review[]
  page: number
  pageSize: number
  total: number
  totalPages: number
  resumo: ReviewSummary
}

export interface ReviewPayload {
  nota: number
  comentario?: string | null
}

export function listReviews(eventId: string, params: { page?: number; pageSize?: number } = {}) {
  return http.get<ReviewsResponse>(`/events/${eventId}/reviews`, { params })
}

/** Cria (201) ou atualiza (200) a avaliação de quem está logado. */
export function saveReview(eventId: string, payload: ReviewPayload) {
  return http.post<Omit<Review, 'usuario'>>(`/events/${eventId}/reviews`, payload)
}

export function deleteMyReview(eventId: string) {
  return http.delete<void>(`/events/${eventId}/reviews/me`)
}
