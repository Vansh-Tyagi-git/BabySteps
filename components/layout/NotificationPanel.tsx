'use client'

import { Bell, CheckCheck, Clock3, HeartHandshake, MessageCircle, Swords, Target, Trophy, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { EmptyState } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { NotificationKind } from '@/lib/types'
import { cn, relativeDay } from '@/lib/utils'

const kindMeta: Record<NotificationKind, { Icon: typeof Bell; tint: string }> = {
  goal: { Icon: Target, tint: 'bg-mine-soft text-mine-deep' },
  invite: { Icon: HeartHandshake, tint: 'bg-her-soft text-her-deep' },
  message: { Icon: MessageCircle, tint: 'bg-lav-soft text-purple-deep' },
  deadline: { Icon: Clock3, tint: 'bg-mine-soft text-mine-deep' },
  bet: { Icon: Swords, tint: 'bg-her-soft text-her-deep' },
  achievement: { Icon: Trophy, tint: 'bg-us-soft text-us-deep' },
  shared: { Icon: Users, tint: 'bg-us-soft text-us-deep' },
}

export function NotificationPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const { state, markNotificationRead, markAllNotificationsRead } = useApp()
  const unread = state.notifications.filter((n) => !n.read).length

  return (
    <div
      role="dialog"
      aria-label="Notifications"
      className="absolute top-12 right-0 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-white bg-white shadow-[0_30px_70px_-30px_rgba(84,52,127,0.55)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
        <div>
          <p className="text-sm font-extrabold text-ink">Notifications</p>
          <p className="text-xs text-muted-foreground">{unread > 0 ? `${unread} unread` : 'You are all caught up'}</p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          disabled={unread === 0}
          className="inline-flex items-center gap-1.5 rounded-full bg-lav-soft px-3 py-1.5 text-xs font-extrabold text-purple-deep transition-colors hover:bg-lav disabled:opacity-50"
        >
          <CheckCheck className="size-3.5" aria-hidden /> Mark all read
        </button>
      </div>

      {state.notifications.length === 0 ? (
        <div className="p-4">
          <EmptyState icon={<Bell className="size-6" aria-hidden />} title="Nothing new yet" description="Little updates from your partner and your goals will show up here." />
        </div>
      ) : (
        <ul className="max-h-[min(26rem,60vh)] divide-y divide-border/60 overflow-y-auto">
          {state.notifications.map((notification) => {
            const meta = kindMeta[notification.kind]
            return (
              <li key={notification.id}>
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(notification.id)
                    onClose()
                    router.push(notification.href)
                  }}
                  className={cn('flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-cream', !notification.read && 'bg-her-soft/35')}
                >
                  <span className={cn('mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl', meta.tint)}>
                    <meta.Icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn('block text-[13px] leading-snug text-pretty', notification.read ? 'font-semibold text-ink/75' : 'font-extrabold text-ink')}>
                      {notification.text}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-semibold text-muted-foreground">{relativeDay(notification.at)}</span>
                  </span>
                  {!notification.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-her" aria-label="Unread" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
