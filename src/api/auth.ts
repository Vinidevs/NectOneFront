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

export interface ForgotPasswordPayload {
  email: string
}

export interface ForgotPasswordResponse {
  message: string
}

export function forgotPassword(payload: ForgotPasswordPayload) {
  return http.post<ForgotPasswordResponse>('/auth/forgot-password', payload)
}

export interface ResetPasswordPayload {
  token: string
  password: string
}

export interface ResetPasswordResponse {
  message: string
}

export function resetPassword(payload: ResetPasswordPayload) {
  return http.post<ResetPasswordResponse>('/auth/reset-password', payload)
}

export function getMe() {
  return http.get<RegisterResponse>('/auth/me')
}
