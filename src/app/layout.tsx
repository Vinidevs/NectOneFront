import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { AppLayout } from '../components/layout/AppLayout'
import './globals.css'

// oxlint-disable-next-line react/only-export-components -- layout.tsx must export both `metadata` and the default component (Next.js App Router convention)
export const metadata: Metadata = {
  title: 'NectOne',
  icons: '/favicon.svg',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  )
}
