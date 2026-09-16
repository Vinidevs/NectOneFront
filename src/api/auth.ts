import { http } from './http'

export interface RegisterPayload {
  name: string
  email: string
  password: string
  role: string
}

export interface RegisterResponse {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  updatedAt: string
}

export function registerUser(payload: RegisterPayload) {
  return http.post<RegisterResponse>('/auth/register', payload)
}
