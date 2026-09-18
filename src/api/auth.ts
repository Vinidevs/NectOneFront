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

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: RegisterResponse
}

export function loginUser(payload: LoginPayload) {
  return http.post<LoginResponse>('/auth/login', payload)
}
