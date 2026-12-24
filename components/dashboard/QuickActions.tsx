import { CalendarPlus, ListChecks, MessageCircle, Swords, Trophy, Zap } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

const ACTIONS = [
  { href: '/achievements', label: 'Achievements', copy: 'Badges & XP', icon: Trophy, tint: 'bg-mine-soft text-mine-deep' },
  { href: '/chat', label: 'Open Chat', copy: 'Say hello', icon: MessageCircle, tint: 'bg-lav-soft text-purple-deep' },
  { href: '/bet-arena?new=1', label: 'Create a Bet', copy: 'Friendly dare', icon: Swords, tint: 'bg-her-soft text-her-deep' },
  { href: '/tasks?new=1', label: 'Add Task', copy: 'One little step', icon: ListChecks, tint: 'bg-us-soft text-us-deep' },
]

export function QuickActions() {
  return (
    <section className="flex flex-col rounded-3xl border border-white bg-white/80 p-5 shadow-[0_20px_50px_-36px_rgba(118,81,165,0.55)] backdrop-blur-sm" aria-label="Quick actions">
      <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-ink">
        <span className="grid size-9 place-items-center rounded-xl bg-lav-soft text-purple-deep">
          <Zap className="size-5" aria-hidden />
        </span>
        Quick Actions
      </h2>
      <ul className="mt-4 grid flex-1 grid-cols-2 gap-2.5">
        {ACTIONS.map((action) => (
          <li key={action.href}>
            <Link
              href={action.href}
              className="flex h-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/70 bg-white px-3 py-3.5 text-center transition-all hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_16px_30px_-20px_rgba(118,81,165,0.6)]"
            >
              <span className={cn('grid size-10 place-items-center rounded-xl', action.tint)}>
                <action.icon className="size-5" aria-hidden />
              </span>
              <span className="text-[13px] font-extrabold text-ink">{action.label}</span>
              <span className="text-[11px] font-semibold text-muted-foreground">{action.copy}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/calendar" className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-extrabold text-purple-deep transition-colors hover:bg-lav-soft">
        <CalendarPlus className="size-3.5" aria-hidden /> Add something to our calendar
      </Link>
    </section>
  )
}
