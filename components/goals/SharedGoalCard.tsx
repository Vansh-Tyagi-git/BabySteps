'use client'

import { CalendarDays, Check, Clock3, MessageCircle, PartyPopper, Trophy } from 'lucide-react'
import { GoalStatusPill } from '@/components/goals/GoalCard'
import { CATEGORY_META } from '@/components/shared/icons'
import { Avatar, Pill, ProgressBar } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { Goal } from '@/lib/types'
import { cn, daysUntil, formatDate, relativeDay } from '@/lib/utils'

export function SharedGoalCard({ goal, onOpen }: { goal: Goal; onOpen: (goal: Goal) => void }) {
  const { state, toggleMilestone, celebrate, sendEncouragement } = useApp()
  const meta = CATEGORY_META[goal.category]
  const partnerName = state.partner.nickname || 'Partner'
  const myName = state.profile.nickname || state.profile.name
  const doneCount = goal.milestones.filter((milestone) => milestone.done).length
  const remaining = daysUntil(goal.deadline)
  const complete = goal.progress >= 100
  const latest = [...goal.updates].sort((a, b) => (a.at < b.at ? 1 : -1))[0]

  return (
    <article className="flex flex-col rounded-3xl border border-us-soft bg-gradient-to-br from-us-soft/70 via-white to-white p-5 shadow-[0_22px_50px_-36px_rgba(111,180,58,0.7)]">
      <div className="flex items-start gap-3">
        <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', meta.tint)}>
          <meta.Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base leading-snug font-black text-ink text-pretty">{goal.title}</h3>
            <GoalStatusPill goal={goal} />
          </div>
          {goal.description && <p className="mt-1 text-sm text-muted-foreground text-pretty">{goal.description}</p>}
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-end justify-between gap-2">
          <p className="text-2xl leading-none font-black text-us-deep">{goal.progress}%</p>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <CalendarDays className="size-3.5" aria-hidden />
            <span className={cn(remaining < 0 && !complete && 'text-destructive')}>
              {complete ? `Completed · ${formatDate(goal.deadline)}` : `Due ${formatDate(goal.deadline)}`}
            </span>
          </p>
        </div>
        <ProgressBar className="mt-2.5" value={goal.progress} tone="us" label={`${goal.title}: ${goal.progress}% complete`} />
        {!complete && remaining >= 0 && remaining <= 14 && (
          <Pill tone="amber" className="mt-2">
            <Clock3 className="size-3" aria-hidden /> {remaining === 0 ? 'Due today' : `${remaining} day${remaining === 1 ? '' : 's'} left`}
          </Pill>
        )}
      </div>

      {goal.milestones.length > 0 && (
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
            Joint milestones · {doneCount}/{goal.milestones.length}
          </p>
          <ul className="space-y-1.5">
            {goal.milestones.map((milestone) => (
              <li key={milestone.id} className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleMilestone(goal.id, milestone.id)}
                  aria-pressed={milestone.done}
                  aria-label={`${milestone.done ? 'Mark as not done' : 'Mark as done'}: ${milestone.title}`}
                  className={cn(
                    'grid size-5 shrink-0 place-items-center rounded-full border-2 transition-all active:scale-90',
                    milestone.done ? 'border-us-bar bg-us-bar text-white' : 'border-input bg-white text-transparent hover:border-us-bar',
                  )}
                >
                  <Check className="size-3" strokeWidth={3.5} aria-hidden />
                </button>
                <span className={cn('text-sm font-semibold', milestone.done ? 'text-muted-foreground line-through' : 'text-ink')}>{milestone.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 flex-1">
        {latest ? (
          <div className="flex items-start gap-2.5 rounded-2xl bg-white/85 p-3">
            <Avatar
              size="xs"
              src={latest.author === 'me' ? state.profile.avatar : state.partner.avatar}
              name={latest.author === 'me' ? myName : partnerName}
              ring={false}
            />
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-muted-foreground">
                {latest.author === 'me' ? myName : partnerName} · {relativeDay(latest.at)}
              </p>
              <p className="text-sm text-ink text-pretty">{latest.text}</p>
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-us-bar/50 px-3 py-2.5 text-xs text-muted-foreground">
            No updates yet — add the first little note for both of you.
          </p>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onOpen(goal)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-us-bar px-4 text-xs font-extrabold text-us-deep transition-transform active:scale-[0.97]"
        >
          <MessageCircle className="size-3.5" aria-hidden /> {complete ? 'View & celebrate' : 'View, comment & update'}
        </button>
        {complete && (
          <>
            <button
              type="button"
              onClick={() => celebrate()}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-white px-3.5 text-xs font-extrabold text-ink transition-colors hover:bg-muted"
            >
              <PartyPopper className="size-3.5 text-her" aria-hidden /> Celebrate
            </button>
            <button
              type="button"
              onClick={() => sendEncouragement(`We actually did it — “${goal.title}” is complete!`, '🎉')}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-white px-3.5 text-xs font-extrabold text-us-deep transition-colors hover:bg-us-soft"
            >
              <Trophy className="size-3.5" aria-hidden /> Cheer for {partnerName}
            </button>
          </>
        )}
      </div>
    </article>
  )
}
