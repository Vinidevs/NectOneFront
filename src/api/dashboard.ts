import { http } from './http'
import type { EventStatus } from './events'

export interface DashboardEvento {
  id: string
  titulo: string
  categoria: string
  dataHora: string
  status: EventStatus
  capacidade: number | null
  imagemCapa: string | null
  visualizacoes: number
  inscritos: number
  checkins: number
  realizado: boolean
  /** % das vagas preenchidas; null quando o evento não tem limite. */
  ocupacao: number | null
  /** % dos inscritos que fizeram check-in; só para evento que já aconteceu. */
  taxaPresenca: number | null
  avaliacaoMedia: number | null
  totalAvaliacoes: number
}

export interface DashboardTotais {
  eventos: number
  publicados: number
  rascunhos: number
  proximos: number
  realizados: number
  inscritos: number
  visualizacoes: number
  checkins: number
  taxaPresenca: number | null
  taxaConversao: number | null
  avaliacaoMedia: number | null
  totalAvaliacoes: number
  comunidades: number
  seguidores: number
}

export interface DashboardData {
  totais: DashboardTotais
  proximoEvento: DashboardEvento | null
  eventos: DashboardEvento[]
  /** Uma entrada por dia da janela pedida, com zero nos dias sem inscrição. */
  inscricoesPorDia: { data: string; total: number }[]
}

export type JanelaDashboard = 7 | 30 | 90

export function getDashboard(dias: JanelaDashboard = 30) {
  return http.get<DashboardData>('/organizers/me/dashboard', { params: { dias } })
}
