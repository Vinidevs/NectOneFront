'use client'

import { useEffect, useState } from 'react'
import { getMe } from '@/api/auth'
import type { RegisterResponse } from '@/api/auth'

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export function useCurrentUser() {
  const [user, setUser] = useState<RegisterResponse | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  useEffect(() => {
    let active = true

    async function loadUser() {
      const token = window.localStorage.getItem('nectone:token')

      if (!token) {
        if (active) setStatus('unauthenticated')
        return
      }

      try {
        const { data } = await getMe()
        if (active) {
          setUser(data)
          setStatus('authenticated')
        }
      } catch {
        if (active) setStatus('unauthenticated')
      }
    }

    loadUser()

    return () => {
      active = false
    }
  }, [])

  return { user, status }
}
