import type { ReactNode } from 'react'
import { DecorativeBackground } from '@/components/ui/DecorativeBackground'

interface AuthLayoutProps {
  brandPanel?: ReactNode
  children: ReactNode
}

export function AuthLayout({ brandPanel, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {brandPanel && (
                <div className="relative hidden overflow-hidden lg:flex lg:items-center lg:justify-center lg:p-12">
          <DecorativeBackground />
          <div className="relative z-10">{brandPanel}</div>
        </div>
      )}

      <div className="flex min-h-screen items-center justify-center p-6">
        {children}
      </div>
    </div>
  )
}