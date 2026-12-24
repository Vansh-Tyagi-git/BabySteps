'use client'

import { CheckCircle2, HeartHandshake, Plus, Sparkles, TrendingUp, Users } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { GoalDetailModal } from '@/components/goals/GoalDetailModal'
import { GoalFormModal } from '@/components/goals/GoalFormModal'
import { SharedGoalCard } from '@/components/goals/SharedGoalCard'
import { EmptyState, PageHeader, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { Goal } from '@/lib/types'
import { averageProgress, cn, daysUntil } from '@/lib/utils'

type SharedFilter = 'all' | 'active' | 'completed'

export default function OurDreamsPage() {
  const { state } = useApp()
  const [openId, setOpenId] = useState<string | null>(null)
  const [formState, setFormState] = useState<{ open: boolean; goal: Goal | null }>({ open: false, goal: null })
  const [filter, setFilter] = useState<SharedFilter>('all')

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('new') === '1') {
      setFormState({ open: true, goal: null })
      window.history.replaceState(null, '', '/our-dreams')
    }
  }, [])

  const connected = state.partner.status === 'connected'
  const partnerName = state.partner.nickname || 'your partner'
  const shared = useMemo(() => state.goals.filter((goal) => goal.owner === 'shared'), [state.goals])
  const combined = averageProgress(shared)
  const totalMilestones = shared.reduce((count, goal) => count + goal.milestones.length, 0)
  const doneMilestones = shared.reduce((count, goal) => count + goal.milestones.filter((m) => m.done).length, 0)
  const completed = shared.filter((goal) => goal.progress >= 100).length

  const filtered = useMemo(() => {
    return shared
      .filter((goal) => (filter === 'all' ? true : filter === 'completed' ? goal.progress >= 100 : goal.progress < 100))
      .sort((a, b) => {
        const aComplete = a.progress >= 100 ? 1 : 0
        const bComplete = b.progress >= 100 ? 1 : 0
        if (aComplete !== bComplete) return aComplete - bComplete
        return daysUntil(a.deadline) - daysUntil(b.deadline)
      })
  }, [shared, filter])

  const stats = [
    { label: 'Shared dreams', value: shared.length, icon: Users, tint: 'bg-us-soft text-us-deep' },
    { label: 'Combined progress', value: `${combined}%`, icon: TrendingUp, tint: 'bg-lav-soft text-purple-deep' },
    { label: 'Milestones together', value: totalMilestones ? `${doneMilestones}/${totalMilestones}` : '0', icon: CheckCircle2, tint: 'bg-us-soft text-us-deep' },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Our Dreams"
        title="A future we are building together"
        subtitle="Dream trips, a first home, a savings pot, learning something new side by side. Add joint milestones, share updates, and watch one combined progress grow."
        action={
          <button type="button" onClick={() => setFormState({ open: true, goal: null })} className={primaryButton}>
            <Plus className="size-4" aria-hidden /> New shared goal
          </button>
        }
      />

      {!connected && (
        <div className="flex flex-col gap-3 rounded-3xl border border-white bg-lav-soft/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/80 text-purple-deep">
              <HeartHandshake className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-extrabold text-ink">
                {state.partner.status === 'pending' ? `${partnerName} hasn’t accepted yet` : 'Your partner isn’t connected yet'}
              </p>
              <p className="text-xs font-semibold text-muted-foreground text-pretty">
                You can start shared goals right now — they will be waiting for {partnerName} the moment you connect.
              </p>
            </div>
          </div>
          <Link href="/connect" className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-white px-4 text-sm font-extrabold text-purple-deep transition-colors hover:bg-lav">
            {state.partner.status === 'pending' ? 'View invitation' : 'Connect partner'}
          </Link>
        </div>
      )}

      {shared.length > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-center gap-3 rounded-2xl border border-white bg-white/80 px-4 py-3 shadow-[0_16px_40px_-32px_rgba(118,81,165,0.6)]">
                <span className={cn('grid size-10 place-items-center rounded-xl', stat.tint)}>
                  <stat.icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-xl leading-none font-black text-ink">{stat.value}</p>
                  <p className="mt-1 text-xs font-bold text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-1 self-start rounded-full bg-white/80 p-1 shadow-[0_12px_30px_-26px_rgba(118,81,165,0.7)]" role="group" aria-label="Filter shared goals">
            {(
              [
                { value: 'all', label: `All (${shared.length})` },
                { value: 'active', label: 'In progress & pending' },
                { value: 'completed', label: `Completed (${completed})` },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter === option.value}
                onClick={() => setFilter(option.value)}
                className={cn(
                  'h-9 rounded-full px-3.5 text-xs font-extrabold transition-colors',
                  filter === option.value ? 'bg-us-bar text-us-deep' : 'text-muted-foreground hover:text-ink',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}

      {shared.length === 0 ? (
        <EmptyState
          icon={<Users className="size-7" aria-hidden />}
          title="Plan a future together"
          description="Start with one dream you both want — a trip, a home, a little savings pot. Add a few joint milestones so it feels real."
          className="py-16"
          action={
            <button type="button" onClick={() => setFormState({ open: true, goal: null })} className={primaryButton}>
              <Sparkles className="size-4" aria-hidden /> Create your first shared goal
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="size-7" aria-hidden />}
          title={filter === 'completed' ? 'Nothing completed yet' : 'Nothing in progress'}
          description={filter === 'completed' ? 'When you both finish a shared dream, it will be celebrated right here.' : 'Everything you planned together is complete. Time to dream up something new!'}
          className="py-12"
          action={
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="inline-flex h-10 items-center rounded-full bg-us-soft px-4 text-sm font-extrabold text-us-deep transition-colors hover:bg-us-bar/40"
            >
              Show all shared goals
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((goal) => (
            <SharedGoalCard key={goal.id} goal={goal} onOpen={(next) => setOpenId(next.id)} />
          ))}
        </div>
      )}

      <GoalDetailModal
        goalId={openId}
        onClose={() => setOpenId(null)}
        onEdit={(goal) => {
          setOpenId(null)
          setFormState({ open: true, goal })
        }}
      />
      <GoalFormModal open={formState.open} goal={formState.goal} owner="shared" onClose={() => setFormState({ open: false, goal: null })} />
    </div>
  )
}
