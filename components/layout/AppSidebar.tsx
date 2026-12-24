'use client'

import { Heart } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Logo } from '@/components/shared/Logo'
import { Pill } from '@/components/shared/ui'
import { NAV_ITEMS, isActivePath } from '@/lib/nav'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

export function AppSidebar() {
  const pathname = usePathname()
  const { state } = useApp()
  const unreadPartnerMessages = state.messages.filter((m) => m.from === 'partner' && !m.seen).length

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-white/80 bg-white/70 backdrop-blur-xl lg:flex">
      <div className="px-5 pt-5 pb-4">
        <Logo href="/dashboard" size="lg" />
        <p className="mt-2 flex items-center gap-1.5 pl-0.5 font-hand text-lg text-purple">
          Grow Together
          <Heart className="size-3.5 text-her" fill="currentColor" aria-hidden />
        </p>
      </div>

      <nav aria-label="Main navigation" className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href)
            const chatBadge = item.badgeKey === 'chat' ? unreadPartnerMessages : 0
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors',
                    active
                      ? 'bg-her-soft text-her-deep shadow-[0_8px_18px_-14px_rgba(244,91,154,0.9)]'
                      : 'text-ink/75 hover:bg-lav-soft hover:text-purple-deep',
                  )}
                >
                  <item.icon className={cn('size-[18px] shrink-0', active ? 'text-her' : 'text-purple/80')} aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.badge === 'new' && <Pill tone="pink" className="px-1.5 py-0 text-[9px] tracking-wide uppercase">New</Pill>}
                  {chatBadge > 0 && (
                    <span className="grid min-w-5 place-items-center rounded-full bg-her px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      {chatBadge}
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="px-4 pb-4">
        <div className="relative overflow-hidden rounded-2xl bg-lav-soft">
          <Image
            src="/images/connect-couple.png"
            alt=""
            width={464}
            height={260}
            className="h-28 w-full object-cover object-top opacity-95"
          />
          <div className="bg-white/85 px-3 py-2 text-center">
            <p className="font-hand text-lg leading-tight text-her-deep">Little steps. Big dreams. Us.</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
