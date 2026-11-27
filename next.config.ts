import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Gera .next/standalone: servidor Node mínimo, usado na imagem Docker.
  output: 'standalone',
}

export default nextConfig
