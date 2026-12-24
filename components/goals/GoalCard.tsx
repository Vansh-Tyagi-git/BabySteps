'use client'

import { CalendarDays, CheckCircle2, Clock3 } from 'lucide-react'
import { CATEGORY_META, goalOwnerAccent } from '@/components/shared/icons'
import { ProgressBar } from '@/components/shared/ui'
import type { Goal } from '@/lib/types'
import { cn, daysUntil, formatDate } from '@/lib/utils'

export function statusPillTone(goal: Goal) {
  if (goal.progress >= 100) return 'green' as const
  if (goal.progress <= 0) return 'purple' as const
  return goal.owner === 'partner' ? ('pink' as const) : goal.owner === 'shared' ? ('green' as const) : ('amber' as const)
}

export function statusText(goal: Goal) {
  if (goal.progress >= 100) return 'Done'
  if (goal.progress <= 0) return 'Pending'
  return 'In Progress'
}

export function GoalStatusPill({ goal }: { goal: Goal }) {
  const tone = statusPillTone(goal)
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold whitespace-nowrap',
        tone === 'green' && 'bg-us-soft text-us-deep',
        tone === 'pink' && 'bg-her-soft text-her-deep',
        tone === 'amber' && 'bg-mine-soft text-mine-deep',
        tone === 'purple' && 'bg-lav-soft text-purple-deep',
      )}
    >
      {goal.progress >= 100 && <CheckCircle2 className="size-3" aria-hidden />}
      {statusText(goal)}
    </span>
  )
}

export function GoalCard({
  goal,
  onOpen,
  className,
}: {
  goal: Goal
  onOpen: (goal: Goal) => void
  className?: string
}) {
  const accent = goalOwnerAccent[goal.owner]
  const meta = CATEGORY_META[goal.category]
  const overdue = daysUntil(goal.deadline) < 0 && goal.progress < 100
  const dueText =
    goal.progress >= 100
      ? `Completed · ${formatDate(goal.deadline)}`
      : overdue
        ? `Overdue · ${formatDate(goal.deadline)}`
        : `Due: ${formatDate(goal.deadline)}`

  return (
    <button
      type="button"
      onClick={() => onOpen(goal)}
      className={cn(
        'group w-full rounded-2xl border border-white bg-white/90 p-3 text-left shadow-[0_8px_20px_-16px_rgba(118,81,165,0.55)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-18px_rgba(118,81,165,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-her/50',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', meta.tint)}>
          <meta.Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <span className="line-clamp-2 text-[13.5px] leading-snug font-extrabold text-ink">{goal.title}</span>
            <GoalStatusPill goal={goal} />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <ProgressBar value={goal.progress} tone={goal.owner === 'partner' ? 'her' : goal.owner === 'shared' ? 'us' : 'mine'} size="sm" label={`${goal.title}: ${goal.progress}%`} />
            <span className={cn('w-9 shrink-0 text-right text-xs font-extrabold', accent.text)}>{goal.progress}%</span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
            {overdue ? <Clock3 className="size-3.5 text-destructive" aria-hidden /> : <CalendarDays className="size-3.5" aria-hidden />}
            <span className={cn(overdue && 'text-destructive')}>{dueText}</span>
          </div>
        </div>
      </div>
    </button>
  )
}
