import { http } from './http'
import type { EventData } from './events'

export interface CommunityOrganizer {
  id: string
  name: string
  email: string
}

/**
 * Formato de comunidade devolvido pelo backend. `seguidores` é o total (número);
 * `isFollowing` vem nas rotas que sabem quem está vendo (listagem e detalhe com
 * token, "seguindo"). `organizador` não vem em GET /communities/mine, onde o
 * dono é sempre quem pediu.
 */
export interface CommunityData {
  id: string
  nome: string
  descricao: string
  imagem: string | null
  organizadorId: string
  organizador?: CommunityOrganizer
  seguidores: number
  isFollowing?: boolean
  createdAt: string
  updatedAt: string
}

/** GET /communities/:id traz também os próximos eventos publicados (até 3). */
export interface CommunityDetailData extends CommunityData {
  organizador: CommunityOrganizer
  isFollowing: boolean
  eventos: EventData[]
}

export interface Paginated<T> {
  data: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface ListCommunitiesParams {
  page?: number
  pageSize?: number
  search?: string
}

/** Campos aceitos por POST /communities e PUT /communities/:id. */
export interface CommunityPayload {
  nome: string
  descricao: string
  imagem?: string | null
}

/** Erros por campo devolvidos pelo backend quando o Zod recusa o payload. */
export type CommunityFieldIssues = Partial<Record<keyof CommunityPayload, string[]>>

export function listCommunities(params: ListCommunitiesParams = {}) {
  return http.get<Paginated<CommunityData>>('/communities', { params })
}

export function getCommunityById(id: string) {
  return http.get<CommunityDetailData>(`/communities/${id}`)
}

export function listMyCommunities(params: { page?: number; pageSize?: number } = {}) {
  return http.get<Paginated<CommunityData>>('/communities/mine', { params })
}

export function listFollowingCommunities(params: { page?: number; pageSize?: number } = {}) {
  return http.get<Paginated<CommunityData>>('/users/me/following', { params })
}

export function createCommunity(payload: CommunityPayload) {
  return http.post<CommunityData>('/communities', payload)
}

export function updateCommunity(id: string, payload: Partial<CommunityPayload>) {
  return http.put<CommunityData>(`/communities/${id}`, payload)
}

export function deleteCommunity(id: string) {
  return http.delete<void>(`/communities/${id}`)
}

export function followCommunity(id: string) {
  return http.post<void>(`/communities/${id}/follow`)
}

export function unfollowCommunity(id: string) {
  return http.delete<void>(`/communities/${id}/follow`)
}

export function listCommunityFollowers(id: string, params: { page?: number; pageSize?: number } = {}) {
  return http.get<Paginated<CommunityOrganizer>>(`/communities/${id}/followers`, { params })
}
