'use client'

import Link from 'next/link'
import { Logo } from '@/components/shared/Logo'

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/50 bg-white/45 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8">
        <Logo href="/" />
        <nav aria-label="Landing sections" className="hidden items-center gap-7 text-sm font-extrabold text-ink/75 md:flex">
          <a href="#features" className="transition-colors hover:text-her-deep">
            Features
          </a>
          <a href="#little-things" className="transition-colors hover:text-her-deep">
            Little things
          </a>
          <a href="#preview" className="transition-colors hover:text-her-deep">
            A peek inside
          </a>
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/login"
            className="inline-flex h-9 shrink-0 items-center rounded-full px-2.5 text-[13px] font-extrabold whitespace-nowrap text-purple-deep transition-colors hover:bg-white/80 sm:h-10 sm:px-3.5 sm:text-sm"
          >
            Log In
          </Link>
          <Link
            href="/signup"
            className="inline-flex h-9 shrink-0 items-center rounded-full bg-her px-3.5 text-[13px] font-extrabold whitespace-nowrap text-white shadow-[0_10px_24px_-12px_rgba(244,91,154,0.95)] transition-transform hover:bg-her/90 active:scale-[0.98] sm:h-10 sm:px-4 sm:text-sm"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  )
}
