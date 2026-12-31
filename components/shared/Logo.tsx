import Image from 'next/image'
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
    <Link href={href} onClick={onClick} className={cn('inline-flex items-center gap-2.5 leading-none', className)} aria-label="babysteps home">
      <span
        className={cn(
          'relative shrink-0 overflow-hidden bg-cream shadow-[0_8px_18px_-8px_rgba(244,91,154,0.55)] ring-1 ring-white/90',
          size === 'lg' ? 'size-10 rounded-[13px]' : 'size-8 rounded-[10px]',
        )}
      >
        <Image
          src="/images/icon.webp"
          alt=""
          fill
          sizes={size === 'lg' ? '40px' : '32px'}
          className="object-cover"
          priority
        />
      </span>
      <span className={cn('font-black tracking-tight text-ink', size === 'lg' ? 'text-3xl sm:text-4xl' : 'text-2xl')}>
        babysteps<span className="text-her">.</span>
      </span>
    </Link>
  )
}
