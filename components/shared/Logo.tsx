import { Heart } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Logo({
  className,
  href = '/',
  onClick,
  size = 'md',
}: {
  className?: string
  href?: string
  onClick?: () => void
  size?: 'md' | 'lg'
}) {
  return (
    <Link href={href} onClick={onClick} className={cn('inline-flex items-center gap-2 leading-none', className)} aria-label="babysteps home">
      <span
        className={cn(
          'grid place-items-center rounded-full bg-her text-white shadow-[0_8px_18px_-8px_rgba(244,91,154,0.95)]',
          size === 'lg' ? 'size-10' : 'size-8',
        )}
      >
        <Heart className={size === 'lg' ? 'size-5' : 'size-4'} fill="currentColor" aria-hidden />
      </span>
      <span className={cn('font-black tracking-tight text-her-deep', size === 'lg' ? 'text-3xl sm:text-4xl' : 'text-2xl')}>
        babysteps<span className="text-her">.</span>
      </span>
    </Link>
  )
}
