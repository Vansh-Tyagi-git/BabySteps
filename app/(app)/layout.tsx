'use client'

import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { MobileNav } from '@/components/layout/MobileNav'
import { TopNavbar } from '@/components/layout/TopNavbar'
import { Logo } from '@/components/shared/Logo'
import { NAV_ITEMS } from '@/lib/nav'
import { useApp } from '@/lib/store'

export function AppLoading() {
  return (
    <div className="auth-canvas grid min-h-dvh place-items-center px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <Logo href="/" size="lg" />
        <p className="flex items-center gap-1.5 text-sm font-bold text-purple">
          Wrapping up a little universe
          <Heart className="size-3.5 animate-pulse text-her" fill="currentColor" aria-hidden />
        </p>
        <span className="sr-only">Loading</span>
      </div>
    </div>
  )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { state, hydrated } = useApp()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (hydrated && !state.session) router.replace('/login')
  }, [hydrated, state.session, router])

  useEffect(() => {
    const match = NAV_ITEMS.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    document.title = match ? `${match.label} · babysteps.` : 'babysteps. — Little steps. Big dreams. Us.'
  }, [pathname])

  if (!hydrated || !state.session) return <AppLoading />

  return (
    <div className="dream-canvas min-h-dvh">
      <a
        href="#main-content"
        className="sr-only z-[200] rounded-full bg-white px-4 py-2 text-sm font-extrabold text-her-deep focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <AppSidebar />
      <div className="lg:pl-[264px]">
        <TopNavbar />
        <main id="main-content" className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-32 sm:px-6 lg:pt-6 lg:pb-12">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
