import { cn } from '@/lib/cn'

interface BrandMarkProps {
  className?: string
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <img src="/favicon.svg" alt="" width={32} height={32} />
      <span className="font-heading text-xl font-bold text-white">
        nect<span className="text-brand-gradient">One</span>
      </span>
    </div>
  )
}