'use client'

import {
  Bell,
  ChevronDown,
  Flame,
  Gift,
  ListChecks,
  LogOut,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  Star,
  Swords,
  Users,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { NotificationPanel } from '@/components/layout/NotificationPanel'
import { Logo } from '@/components/shared/Logo'
import { Avatar } from '@/components/shared/ui'
import { NAV_ITEMS } from '@/lib/nav'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

function useDismiss(ref: RefObject<HTMLElement | null>, onDismiss: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onDismiss()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss()
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [ref, onDismiss, active])
}

function SearchBox() {
  const router = useRouter()
  const { state } = useApp()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const connected = state.partner.status === 'connected'

  useDismiss(wrapRef, () => setFocused(false), focused)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const items: { id: string; title: string; meta: string; href: string; Icon: typeof Search }[] = []

    for (const goal of state.goals) {
      if (goal.owner === 'partner' && (!connected || goal.visibility !== 'shared')) continue
      if (!goal.title.toLowerCase().includes(q) && !goal.description.toLowerCase().includes(q)) continue
      items.push({
        id: goal.id,
        title: goal.title,
        meta: goal.owner === 'me' ? 'My dream' : goal.owner === 'shared' ? 'Shared dream' : `${state.partner.nickname || 'Partner'}'s dream`,
        href: goal.owner === 'me' ? '/dreams' : goal.owner === 'shared' ? '/our-dreams' : '/partner',
        Icon: goal.owner === 'shared' ? Users : Sparkles,
      })
    }
    for (const task of state.tasks) {
      if (!task.title.toLowerCase().includes(q)) continue
      items.push({ id: task.id, title: task.title, meta: task.completed ? 'Task · done' : 'Task', href: '/tasks', Icon: ListChecks })
    }
    for (const bet of state.bets) {
      if (!bet.title.toLowerCase().includes(q)) continue
      items.push({ id: bet.id, title: bet.title, meta: 'Bet Arena', href: '/bet-arena', Icon: Swords })
    }
    for (const item of NAV_ITEMS) {
      if (item.label.toLowerCase().includes(q)) {
        items.push({ id: `nav-${item.href}`, title: item.label, meta: 'Page', href: item.href, Icon: item.icon })
      }
    }
    return items.slice(0, 7)
  }, [query, state.goals, state.tasks, state.bets, state.partner.nickname, connected])

  const go = (href: string) => {
    setQuery('')
    setFocused(false)
    router.push(href)
  }

  return (
    <div ref={wrapRef} className="relative w-full max-w-md">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          if (results[0]) go(results[0].href)
        }}
      >
        <label htmlFor="global-search" className="sr-only">
          Search dreams, tasks and bets
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            id="global-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setFocused(true)}
            placeholder="Search dreams, tasks, bets…"
            autoComplete="off"
            className="h-10 w-full rounded-full border border-white bg-white/85 pr-10 pl-10 text-sm font-semibold text-ink shadow-[0_8px_20px_-18px_rgba(118,81,165,0.8)] outline-none placeholder:font-medium placeholder:text-muted-foreground/80 focus:border-her/50 focus:ring-3 focus:ring-her/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
      </form>

      {focused && query.trim() && (
        <div className="absolute top-12 left-0 z-50 w-full overflow-hidden rounded-2xl border border-white bg-white shadow-[0_24px_60px_-24px_rgba(84,52,127,0.55)]">
          {results.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted-foreground">
              No matches for “{query.trim()}”. Try “DSA”, “Kyoto” or “bet”.
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-1">
              {results.map((result) => (
                <li key={result.id}>
                  <button
                    type="button"
                    onClick={() => go(result.href)}
                    className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-cream"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-lav-soft text-purple-deep">
                      <result.Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-extrabold text-ink">{result.title}</span>
                      <span className="block text-[11px] font-semibold text-muted-foreground">{result.meta}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export function TopNavbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { state, logout, toast } = useApp()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const notificationRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const unread = state.notifications.filter((n) => !n.read).length
  const partnerConnected = state.partner.status === 'connected'
  const displayName = state.profile.nickname || state.profile.name

  useDismiss(notificationRef, () => setNotificationsOpen(false), notificationsOpen)
  useDismiss(profileRef, () => setProfileOpen(false), profileOpen)

  useEffect(() => {
    setNotificationsOpen(false)
    setProfileOpen(false)
  }, [pathname])

  const signOut = () => {
    setProfileOpen(false)
    logout()
    router.push('/login')
    toast('You have been signed out.', 'info')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-white/65 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <div className="lg:hidden">
          <Logo href="/dashboard" />
        </div>

        <div className="hidden min-w-0 flex-1 md:block">
          <SearchBox />
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-ink shadow-[0_8px_20px_-18px_rgba(118,81,165,0.8)] sm:inline-flex">
            <Flame className="size-4 text-mine" fill="currentColor" aria-hidden />
            {state.streak}
            <span className="font-semibold text-muted-foreground">day streak</span>
          </span>
          <span className="hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-ink shadow-[0_8px_20px_-18px_rgba(118,81,165,0.8)] sm:inline-flex">
            <Star className="size-4 text-mine" fill="currentColor" aria-hidden />
            {state.xp.toLocaleString()}
            <span className="font-semibold text-muted-foreground">XP</span>
          </span>

          {partnerConnected && (
            <Link
              href="/partner"
              className="hidden items-center gap-2 rounded-full bg-white py-1 pr-3 pl-1 text-xs font-extrabold text-ink shadow-[0_8px_20px_-18px_rgba(118,81,165,0.8)] transition-colors hover:bg-her-soft md:inline-flex"
              aria-label={`Visit ${state.partner.nickname}'s space`}
            >
              <Avatar src={state.partner.avatar} name={state.partner.nickname || 'Partner'} size="xs" ring={false} />
              <span className="max-w-20 truncate">{state.partner.nickname}</span>
            </Link>
          )}

          <div ref={notificationRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((open) => !open)
                setProfileOpen(false)
              }}
              aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
              aria-expanded={notificationsOpen}
              className="relative grid size-10 place-items-center rounded-full bg-white text-ink shadow-[0_8px_20px_-18px_rgba(118,81,165,0.8)] transition-colors hover:bg-her-soft hover:text-her-deep"
            >
              <Bell className="size-[18px]" aria-hidden />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid min-w-4.5 place-items-center rounded-full bg-her px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
                  {unread}
                </span>
              )}
            </button>
            {notificationsOpen && <NotificationPanel onClose={() => setNotificationsOpen(false)} />}
          </div>

          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((open) => !open)
                setNotificationsOpen(false)
              }}
              aria-label={`Account menu for ${displayName}`}
              aria-expanded={profileOpen}
              className="flex items-center gap-1.5 rounded-full bg-white p-1 shadow-[0_8px_20px_-18px_rgba(118,81,165,0.8)] transition-colors hover:bg-her-soft"
            >
              <Avatar src={state.profile.avatar} name={displayName} size="sm" ring={false} />
              <ChevronDown className={cn('mr-1 hidden size-4 text-muted-foreground transition-transform sm:block', profileOpen && 'rotate-180')} aria-hidden />
            </button>

            {profileOpen && (
              <div className="absolute top-12 right-0 z-50 w-64 overflow-hidden rounded-3xl border border-white bg-white shadow-[0_30px_70px_-30px_rgba(84,52,127,0.55)]">
                <div className="flex items-center gap-3 border-b border-border/70 bg-cream/70 px-4 py-3">
                  <Avatar src={state.profile.avatar} name={displayName} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-ink">{displayName}</p>
                    <p className="truncate text-xs text-muted-foreground">{state.profile.email}</p>
                  </div>
                </div>
                {state.isDemo && (
                  <p className="border-b border-border/70 bg-mine-soft/70 px-4 py-2 text-[11px] font-bold text-mine-deep">
                    Demo mode · data saved in this browser only
                  </p>
                )}
                <div className="p-2">
                  <Link
                    href="/settings"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-cream"
                  >
                    <SettingsIcon className="size-4 text-purple" aria-hidden /> Settings
                  </Link>
                  <Link
                    href="/little-things"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-cream"
                  >
                    <Gift className="size-4 text-her" aria-hidden /> Little Things
                  </Link>
                  <button
                    type="button"
                    onClick={signOut}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-ink transition-colors hover:bg-her-soft hover:text-her-deep"
                  >
                    <LogOut className="size-4" aria-hidden /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pb-3 md:hidden">
        <SearchBox />
      </div>
    </header>
  )
}
