import { http } from './http'
import type { EventData } from './events'

export interface CommunityOrganizer {
  id: string
  name: string
  email: string
}

export interface CommunityData {
  id: string
  nome: string
  descricao: string
  imagemCapa: string | null
  organizadorId: string
  organizador: CommunityOrganizer
  seguidores: number
  createdAt: string
  updatedAt: string
}

export interface ListCommunitiesParams {
  page?: number
  pageSize?: number
  search?: string
}

export interface ListCommunitiesResponse {
  data: CommunityData[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface CommunityDetailData extends CommunityData {
  proximosEventos: EventData[]
}

export function listCommunities(params: ListCommunitiesParams = {}) {
  return http.get<ListCommunitiesResponse>('/communities', { params })
}

export function getCommunityById(id: string) {
  return http.get<CommunityDetailData>(`/communities/${id}`)
}

export function listMyCommunities() {
  return http.get<ListCommunitiesResponse>('/communities/mine')
}