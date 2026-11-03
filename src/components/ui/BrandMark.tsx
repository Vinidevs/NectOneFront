import { cn } from '@/lib/cn'

interface BrandMarkProps {
  className?: string
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <img
      src="/logoNectOne.png"
      alt="NectOne"
      className={cn('h-8 w-auto shrink-0 self-start', className)}
    />
  )
}
