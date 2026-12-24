'use client'

import { motion } from 'framer-motion'
import { CheckCircle2, ListFilter, Search, Sparkles, Target, TrendingUp, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { GoalCard } from '@/components/goals/GoalCard'
import { GoalDetailModal } from '@/components/goals/GoalDetailModal'
import { GoalFormModal } from '@/components/goals/GoalFormModal'
import { CATEGORY_META } from '@/components/shared/icons'
import { EmptyState, PageHeader, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { Goal, GoalCategory } from '@/lib/types'
import { averageProgress, cn } from '@/lib/utils'

type StatusFilter = 'all' | 'active' | 'completed'

export default function DreamsPage() {
  const { state, toast } = useApp()
  const [openId, setOpenId] = useState<string | null>(null)
  const [formState, setFormState] = useState<{ open: boolean; goal: Goal | null }>({ open: false, goal: null })
  const [category, setCategory] = useState<'all' | GoalCategory>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('new') === '1') {
      setFormState({ open: true, goal: null })
      window.history.replaceState(null, '', '/dreams')
    }
  }, [])

  const myGoals = useMemo(() => state.goals.filter((goal) => goal.owner === 'me'), [state.goals])
  const usedCategories = useMemo(() => Array.from(new Set(myGoals.map((goal) => goal.category))), [myGoals])
  const completed = myGoals.filter((goal) => goal.progress >= 100).length
  const active = myGoals.length - completed
  const overall = averageProgress(myGoals)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return myGoals
      .filter((goal) => (category === 'all' ? true : goal.category === category))
      .filter((goal) => (status === 'all' ? true : status === 'completed' ? goal.progress >= 100 : goal.progress < 100))
      .filter((goal) => (q ? goal.title.toLowerCase().includes(q) || goal.description.toLowerCase().includes(q) : true))
      .sort((a, b) => Number(a.progress >= 100) - Number(b.progress >= 100) || b.progress - a.progress)
  }, [myGoals, category, status, query])

  const resetFilters = () => {
    setCategory('all')
    setStatus('all')
    setQuery('')
  }
  const hasFilters = category !== 'all' || status !== 'all' || query.trim().length > 0

  const stats = [
    { label: 'Active dreams', value: active, icon: Target, tint: 'bg-mine-soft text-mine-deep' },
    { label: 'Completed', value: completed, icon: CheckCircle2, tint: 'bg-us-soft text-us-deep' },
    { label: 'Average progress', value: `${overall}%`, icon: TrendingUp, tint: 'bg-her-soft text-her-deep' },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="My Dreams"
        title="Your personal future, one step at a time"
        subtitle="Education, career, fitness, travel, hobbies — this is your space to dream out loud. Share a goal with your partner only when you want to."
        action={
          <button type="button" onClick={() => setFormState({ open: true, goal: null })} className={primaryButton}>
            <Sparkles className="size-4" aria-hidden /> New dream
          </button>
        }
      />

      {myGoals.length > 0 && (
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
      )}

      {myGoals.length > 0 && (
        <div className="space-y-3 rounded-3xl border border-white bg-white/70 p-4 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="dreams-search" className="sr-only">
                Search your dreams
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                id="dreams-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search your dreams…"
                className="input-soft h-10 pr-9 pl-10 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute top-1/2 right-3 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted">
                  <X className="size-3.5" aria-hidden />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1 rounded-full bg-muted p-1" role="group" aria-label="Filter by status">
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'active', label: 'Active' },
                  { value: 'completed', label: 'Completed' },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={status === option.value}
                  onClick={() => setStatus(option.value)}
                  className={cn(
                    'h-8 rounded-full px-3.5 text-xs font-extrabold transition-colors',
                    status === option.value ? 'bg-white text-ink shadow-sm' : 'text-muted-foreground hover:text-ink',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <ListFilter className="mr-1 size-3.5 text-muted-foreground" aria-hidden />
            <button
              type="button"
              aria-pressed={category === 'all'}
              onClick={() => setCategory('all')}
              className={cn(
                'h-8 rounded-full border px-3 text-xs font-extrabold transition-colors',
                category === 'all' ? 'border-her bg-her-soft text-her-deep' : 'border-border bg-white text-muted-foreground hover:text-ink',
              )}
            >
              All categories
            </button>
            {usedCategories.map((key) => {
              const meta = CATEGORY_META[key]
              const activeChip = category === key
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={activeChip}
                  onClick={() => setCategory(key)}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-extrabold transition-colors',
                    activeChip ? 'border-purple bg-lav text-purple-deep' : 'border-border bg-white text-muted-foreground hover:text-ink',
                  )}
                >
                  <meta.Icon className="size-3.5" aria-hidden /> {meta.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {myGoals.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="size-7" aria-hidden />}
          title="Your first dream is waiting"
          description="Think of one thing you would love to achieve this year. Give it a deadline, break it into little steps, and start today."
          className="py-16"
          action={
            <button type="button" onClick={() => setFormState({ open: true, goal: null })} className={primaryButton}>
              <Sparkles className="size-4" aria-hidden /> Write your first dream
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="size-7" aria-hidden />}
          title="No dreams match those filters"
          description="Try a different category or clear the search to see all of your dreams again."
          className="py-14"
          action={
            <button
              type="button"
              onClick={() => {
                resetFilters()
                toast('Filters cleared.', 'info')
              }}
              className="inline-flex h-10 items-center rounded-full bg-her-soft px-4 text-sm font-extrabold text-her-deep transition-colors hover:bg-her/20"
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <>
          <p className="text-xs font-bold text-muted-foreground" aria-live="polite">
            Showing {filtered.length} of {myGoals.length} dream{myGoals.length === 1 ? '' : 's'}
            {hasFilters ? ' · filtered' : ''}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((goal, index) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.24), ease: [0.22, 1, 0.36, 1] }}
              >
                <GoalCard goal={goal} onOpen={(nextGoal) => setOpenId(nextGoal.id)} />
              </motion.div>
            ))}
          </div>
        </>
      )}

      <GoalDetailModal
        goalId={openId}
        onClose={() => setOpenId(null)}
        onEdit={(goal) => {
          setOpenId(null)
          setFormState({ open: true, goal })
        }}
      />
      <GoalFormModal open={formState.open} goal={formState.goal} owner="me" onClose={() => setFormState({ open: false, goal: null })} />
    </div>
  )
}
