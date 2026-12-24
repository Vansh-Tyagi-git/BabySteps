'use client'

import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { GoalCard } from '@/components/goals/GoalCard'
import { Avatar, ProgressBar } from '@/components/shared/ui'
import type { Goal } from '@/lib/types'
import { activeGoals, averageProgress, cn } from '@/lib/utils'

const columnTones = {
  partner: {
    shell: 'border-her-soft bg-gradient-to-b from-her-soft/70 to-white/60',
    icon: 'bg-her-soft text-her-deep',
    bar: 'her' as const,
    link: 'text-her-deep hover:bg-her-soft',
  },
  shared: {
    shell: 'border-us-soft bg-gradient-to-b from-us-soft/80 to-white/60',
    icon: 'bg-us-soft text-us-deep',
    bar: 'us' as const,
    link: 'text-us-deep hover:bg-us-soft',
  },
  me: {
    shell: 'border-mine-soft bg-gradient-to-b from-mine-soft/80 to-white/60',
    icon: 'bg-mine-soft text-mine-deep',
    bar: 'mine' as const,
    link: 'text-mine-deep hover:bg-mine-soft',
  },
}

type ColumnOwner = keyof typeof columnTones

export function GoalColumn({
  owner,
  title,
  icon,
  avatarSrc,
  avatarName,
  headline,
  subline,
  greeting,
  goals,
  limit = 3,
  viewAllHref,
  viewAllLabel = 'View All',
  onOpen,
  empty,
}: {
  owner: ColumnOwner
  title: string
  icon: ReactNode
  avatarSrc?: string
  avatarName: string
  headline: string
  subline?: string
  greeting: string
  goals: Goal[]
  limit?: number
  viewAllHref: string
  viewAllLabel?: string
  onOpen: (goal: Goal) => void
  empty: ReactNode
}) {
  const tone = columnTones[owner]
  const visible = goals.slice(0, limit)
  const overall = averageProgress(goals)
  const active = activeGoals(goals).length

  return (
    <section className={cn('flex flex-col rounded-3xl border p-4 shadow-[0_20px_50px_-36px_rgba(118,81,165,0.55)] backdrop-blur-sm sm:p-5', tone.shell)} aria-label={title}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-ink">
          <span className={cn('grid size-9 place-items-center rounded-xl', tone.icon)}>{icon}</span>
          {title}
        </h2>
        <Link
          href={viewAllHref}
          className={cn('inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-xs font-extrabold transition-colors', tone.link)}
        >
          {viewAllLabel} <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <Avatar src={avatarSrc} name={avatarName} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-ink">{greeting}</p>
          <p className="text-xs font-semibold text-muted-foreground">
            {goals.length > 0 ? `${active} active goal${active === 1 ? '' : 's'} · ${overall}% overall` : (subline ?? 'No goals here yet')}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <ProgressBar value={overall} tone={tone.bar} size="sm" label={`${title} overall progress`} />
            {goals.length > 0 && <span className="text-[11px] font-extrabold text-muted-foreground">{overall}%</span>}
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs font-semibold text-muted-foreground">{headline}</p>

      <div className="mt-3.5 flex-1 space-y-2.5">
        {visible.length > 0 ? visible.map((goal) => <GoalCard key={goal.id} goal={goal} onOpen={onOpen} />) : empty}
      </div>

      {goals.length > limit && (
        <Link
          href={viewAllHref}
          className={cn('mt-3 inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/85 text-sm font-extrabold transition-colors', tone.link)}
        >
          {viewAllLabel} {goals.length} goals <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </section>
  )
}
