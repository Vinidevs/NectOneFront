import { http } from './http'

export type NotificationType =
  | 'inscricao'
  | 'lembrete'
  | 'evento_alterado'
  | 'evento_cancelado'
  | 'novo_evento_comunidade'
  | 'avaliar_evento'
  | 'checkin'
  | 'nova_avaliacao'
  | 'vaga_liberada'

export interface NotificationData {
  id: string
  tipo: NotificationType | string
  titulo: string
  mensagem: string
  /** Caminho interno do front para onde a notificação leva. */
  link: string | null
  lidaEm: string | null
  createdAt: string
}

export interface NotificationsResponse {
  data: NotificationData[]
  page: number
  pageSize: number
  total: number
  totalPages: number
  naoLidas: number
}

export function listNotifications(params: { page?: number; pageSize?: number; naoLidas?: boolean } = {}) {
  return http.get<NotificationsResponse>('/users/me/notifications', { params })
}

export function getUnreadCount() {
  return http.get<{ naoLidas: number }>('/users/me/notifications/unread-count')
}

export function markNotificationRead(id: string) {
  return http.patch<NotificationData>(`/users/me/notifications/${id}/read`)
}

export function markAllNotificationsRead() {
  return http.patch<{ atualizadas: number }>('/users/me/notifications/read-all')
}

export function deleteNotification(id: string) {
  return http.delete<void>(`/users/me/notifications/${id}`)
}
