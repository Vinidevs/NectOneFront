import type { Metadata } from 'next'
import { ToastProvider } from '@/components/ui/ToastProvider'
import './globals.css'

export const metadata: Metadata = {
  title: 'NectOne',
  description: 'Sistema NectOne',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-950 text-slate-100 min-h-screen">
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  )
}