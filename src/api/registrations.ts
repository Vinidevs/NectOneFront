import { http } from './http'

/**
 * ⚠️ CONTRATO PROVISÓRIO — endpoints ainda não implementados no backend.
 *
 * Quando o backend expor os endpoints reais, ajustar APENAS este arquivo.
 * O restante do front (botão, hook, modal, toasts) não precisa mudar.
 *
 * Contrato esperado:
 *  - POST   /events/:id/register → 201 { id, eventId, userId, createdAt }
 *  - DELETE /events/:id/register → 204 (No Content)
 *  - GET    /events/:id          → incluir `isRegistered: boolean` e
 *                                  `vagasRestantes: number | null` quando
 *                                  a request vier com Authorization (logado).
 *
 * Erros esperados no POST:
 *  - 401 → não autenticado (interceptor desloga automaticamente)
 *  - 404 → evento não encontrado
 *  - 409 → conflito (duplicada OU esgotada) — o backend diferencia via `message`:
 *      "Você já está inscrito neste evento" → duplicada
 *      "Vagas esgotadas" → esgotada
 */

export interface RegistrationData {
  id: string
  eventId: string
  userId: string
  createdAt: string
}

export function registerForEvent(eventId: string) {
  return http.post<RegistrationData>(`/events/${eventId}/register`)
}

export function cancelRegistration(eventId: string) {
  return http.delete<void>(`/events/${eventId}/register`)
}

/**
 * Extrai uma mensagem amigável de erro do backend.
 * Usada pelos toasts do <EventRegistrationButton>.
 */
export function getRegistrationErrorMessage(error: unknown): string {
  // Import dinâmico pra não criar dependência dura do axios neste módulo.
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { status?: number; data?: { message?: string } } })
      .response
    const status = response?.status
    const message = response?.data?.message

    if (status === 409) {
      // Backend pode usar 409 pra duplicada OU esgotada.
      if (message?.toLowerCase().includes('inscrit')) {
        return 'Você já está inscrito neste evento.'
      }
      if (message?.toLowerCase().includes('vaga') || message?.toLowerCase().includes('lotad')) {
        return 'As vagas para este evento esgotaram.'
      }
      return message ?? 'Não foi possível concluir a inscrição.'
    }

    if (status === 404) {
      return 'Evento não encontrado.'
    }

    if (message) return message
  }

  return 'Não foi possível concluir a operação. Tente novamente.'
}