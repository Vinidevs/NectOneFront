import axios from 'axios'

import { env } from '../lib/env'

export const http = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('nectone:token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
