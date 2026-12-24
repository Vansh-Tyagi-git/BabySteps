'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { CalendarPlus, LayoutDashboard, ListChecks, LogOut, Menu, MessageCircle, Plus, Sparkles, Swords, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Logo } from '@/components/shared/Logo'
import { Avatar } from '@/components/shared/ui'
import { NAV_ITEMS, isActivePath } from '@/lib/nav'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

const bottomItems = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/dreams', label: 'Dreams', icon: Sparkles },
  { href: '/tasks', label: 'Tasks', icon: ListChecks },
  { href: '/chat', label: 'Chat', icon: MessageCircle },
]

const quickActions = [
  { href: '/dreams?new=1', label: 'New dream', icon: Sparkles, tint: 'bg-mine-soft text-mine-deep' },
  { href: '/tasks?new=1', label: 'New task', icon: ListChecks, tint: 'bg-us-soft text-us-deep' },
  { href: '/bet-arena?new=1', label: 'New bet', icon: Swords, tint: 'bg-her-soft text-her-deep' },
  { href: '/calendar?new=1', label: 'Add event', icon: CalendarPlus, tint: 'bg-lav-soft text-purple-deep' },
]

export function MobileNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { state, logout, toast } = useApp()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [fabOpen, setFabOpen] = useState(false)
  const displayName = state.profile.nickname || state.profile.name
  const unreadPartnerMessages = state.messages.filter((m) => m.from === 'partner' && !m.seen).length

  useEffect(() => {
    setDrawerOpen(false)
    setFabOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!drawerOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  const signOut = () => {
    setDrawerOpen(false)
    logout()
    router.push('/login')
    toast('You have been signed out.', 'info')
  }

  return (
    <>
      {/* Floating action button */}
      <div className="fixed right-4 bottom-24 z-50 flex flex-col items-end gap-2 lg:hidden">
        <AnimatePresence>
          {fabOpen && (
            <motion.ul
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.94 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="flex flex-col gap-1.5 rounded-2xl border border-white bg-white/95 p-2 shadow-[0_20px_50px_-24px_rgba(84,52,127,0.6)]"
            >
              {quickActions.map((action) => (
                <li key={action.href}>
                  <Link
                    href={action.href}
                    onClick={() => setFabOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-extrabold text-ink transition-colors hover:bg-cream"
                  >
                    <span className={cn('grid size-8 place-items-center rounded-xl', action.tint)}>
                      <action.icon className="size-4" aria-hidden />
                    </span>
                    {action.label}
                  </Link>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={() => setFabOpen((open) => !open)}
          aria-label={fabOpen ? 'Close quick actions' : 'Quick actions'}
          aria-expanded={fabOpen}
          className="grid size-14 place-items-center rounded-full bg-her text-white shadow-[0_14px_30px_-12px_rgba(244,91,154,0.95)] transition-transform active:scale-95"
        >
          <Plus className={cn('size-6 transition-transform', fabOpen && 'rotate-45')} aria-hidden />
        </button>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white bg-white/92 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_30px_-22px_rgba(118,81,165,0.55)] backdrop-blur-xl lg:hidden"
      >
        <ul className="grid grid-cols-5 items-center">
          {bottomItems.map((item) => {
            const active = isActivePath(pathname, item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-extrabold transition-colors',
                    active ? 'text-her-deep' : 'text-muted-foreground',
                  )}
                >
                  <span className={cn('relative grid h-8 w-12 place-items-center rounded-full transition-colors', active && 'bg-her-soft')}>
                    <item.icon className="size-[18px]" aria-hidden />
                    {item.href === '/chat' && unreadPartnerMessages > 0 && (
                      <span className="absolute top-0.5 right-2 size-2 rounded-full bg-her ring-2 ring-white" />
                    )}
                  </span>
                  {item.label}
                </Link>
              </li>
            )
          })}
          <li>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open all navigation"
              aria-expanded={drawerOpen}
              className="flex w-full flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-extrabold text-muted-foreground"
            >
              <span className="grid h-8 w-12 place-items-center rounded-full">
                <Menu className="size-[18px]" aria-hidden />
              </span>
              More
            </button>
          </li>
        </ul>
      </nav>

      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[95] lg:hidden">
            <motion.div
              className="absolute inset-0 bg-[#2b1738]/45 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              aria-hidden
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="All navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              className="relative flex h-full w-72 max-w-[86vw] flex-col rounded-r-3xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <Logo href="/dashboard" onClick={() => setDrawerOpen(false)} />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation"
                  className="grid size-9 place-items-center rounded-full bg-muted text-muted-foreground"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
              <div className="mx-5 mb-3 flex items-center gap-3 rounded-2xl bg-cream p-3">
                <Avatar src={state.profile.avatar} name={displayName} size="md" ring={false} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-ink">{displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">{state.xp.toLocaleString()} XP · {state.streak} day streak</p>
                </div>
              </div>
              <nav aria-label="All pages" className="flex-1 overflow-y-auto px-3 pb-4">
                <ul className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const active = isActivePath(pathname, item.href)
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors',
                            active ? 'bg-her-soft text-her-deep' : 'text-ink/80 hover:bg-lav-soft',
                          )}
                        >
                          <item.icon className={cn('size-[18px]', active ? 'text-her' : 'text-purple/80')} aria-hidden />
                          <span className="flex-1">{item.label}</span>
                          {item.href === '/chat' && unreadPartnerMessages > 0 && (
                            <span className="grid min-w-5 place-items-center rounded-full bg-her px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                              {unreadPartnerMessages}
                            </span>
                          )}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>
              <div className="border-t border-border/70 p-3">
                <button
                  type="button"
                  onClick={signOut}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-her-soft hover:text-her-deep"
                >
                  <LogOut className="size-[18px]" aria-hidden /> Sign out
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
