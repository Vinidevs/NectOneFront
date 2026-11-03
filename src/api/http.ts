import axios, {
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'

import { env } from '../lib/env'

export const http = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
})

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem('nectone:token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

http.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: unknown) => {
    // Token expirado/inválido: avisa o AuthContext pra deslogar em qualquer lugar do app.
    // Ignoramos o 401 do próprio /auth/login (credenciais erradas) para não
    // derrubar o usuário que só errou a senha.
    if (
      typeof window !== 'undefined' &&
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !error.config?.url?.includes('/auth/login')
    ) {
      window.dispatchEvent(new Event('nectone:unauthorized'))
    }

    return Promise.reject(error)
  },
)