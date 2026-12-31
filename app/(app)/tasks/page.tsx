'use client'

import { CalendarClock, CheckCircle2, ListChecks, Plus, Sun } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState, PageHeader, ProgressBar, primaryButton } from '@/components/shared/ui'
import { TaskFormModal } from '@/components/tasks/TaskFormModal'
import { TaskItem } from '@/components/tasks/TaskItem'
import { useApp } from '@/lib/store'
import type { Task } from '@/lib/types'
import { addDays, cn, todayISO } from '@/lib/utils'

type TaskFilter = 'today' | 'upcoming' | 'completed' | 'all'
type PriorityFilter = 'all' | 'high' | 'medium' | 'low'

export default function TasksPage() {
  const { state } = useApp()
  const [filter, setFilter] = useState<TaskFilter>('today')
  const [ownerFilter, setOwnerFilter] = useState<'all' | 'me' | 'partner'>('all')
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all')
  const [formState, setFormState] = useState<{ open: boolean; task: Task | null }>({ open: false, task: null })
  const connected = state.partner.status === 'connected'
  const partnerName = state.partner.nickname || 'Partner'

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('new') === '1') {
      setFormState({ open: true, task: null })
      window.history.replaceState(null, '', '/tasks')
    }
  }, [])

  const today = todayISO()
  const tomorrow = addDays(1)

  const visibleTasks = useMemo(() => {
    if (ownerFilter === 'me') return state.tasks.filter((task) => task.owner !== 'partner')
    if (ownerFilter === 'partner') return state.tasks.filter((task) => task.owner === 'partner')
    return state.tasks
  }, [state.tasks, ownerFilter])

  const buckets = useMemo(() => {
    const tasks = visibleTasks
    return {
      today: tasks.filter((task) => !task.completed && task.dueDate <= today),
      upcoming: tasks.filter((task) => !task.completed && task.dueDate > today),
      completed: tasks.filter((task) => task.completed),
      all: tasks,
    }
  }, [visibleTasks, today])

  const todays = state.tasks.filter((task) => task.owner !== 'partner' && task.dueDate === today)
  const doneToday = todays.filter((task) => task.completed).length
  const todayPercent = todays.length ? Math.round((doneToday / todays.length) * 100) : 0

  const list = useMemo(() => {
    const base = [...buckets[filter]]
    const filtered = priorityFilter === 'all' ? base : base.filter((task) => task.priority === priorityFilter)
    const priorityRank = { high: 0, medium: 1, low: 2 } as const
    return filtered.sort((a, b) => {
      if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed)
      if (a.dueDate !== b.dueDate) return a.dueDate < b.dueDate ? -1 : 1
      return priorityRank[a.priority] - priorityRank[b.priority]
    })
  }, [buckets, filter, priorityFilter])

  const tabs: { value: TaskFilter; label: string; count: number; icon: typeof Sun }[] = [
    { value: 'today', label: 'Today', count: buckets.today.length, icon: Sun },
    { value: 'upcoming', label: 'Upcoming', count: buckets.upcoming.length, icon: CalendarClock },
    { value: 'completed', label: 'Completed', count: buckets.completed.length, icon: CheckCircle2 },
    { value: 'all', label: 'All', count: buckets.all.length, icon: ListChecks },
  ]

  const emptyCopy: Record<TaskFilter, { title: string; description: string }> = {
    today: { title: 'Nothing left for today', description: 'Enjoy the little breather — or add a tiny task and keep the momentum going.' },
    upcoming: { title: 'No upcoming tasks', description: 'Future you will thank you for planning ahead. Add something for later this week.' },
    completed: { title: 'Nothing completed yet', description: 'Check off your first task and it will land here (with a little heart).' },
    all: { title: 'No tasks yet', description: 'Start with one small thing you can finish today.' },
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Tasks"
        title="Today, one little step at a time"
        subtitle={
          connected
            ? `See your tasks and ${partnerName}’s daily steps side by side. Only you can edit or check off your own tasks.`
            : 'Plan your day, break big things into subtasks, and let the tiny wins add up.'
        }
        action={
          <button type="button" onClick={() => setFormState({ open: true, task: null })} className={primaryButton}>
            <Plus className="size-4" aria-hidden /> Add task
          </button>
        }
      />

      {connected && (
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: 'all', label: 'All tasks' },
              { value: 'me', label: 'Mine' },
              { value: 'partner', label: partnerName },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setOwnerFilter(item.value)}
              className={cn(
                'inline-flex h-9 items-center rounded-full px-4 text-xs font-extrabold transition-colors',
                ownerFilter === item.value
                  ? 'bg-her text-white shadow-[0_8px_18px_-12px_rgba(244,91,154,0.9)]'
                  : 'border border-white bg-white/80 text-muted-foreground hover:text-ink',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white bg-white/80 p-4 shadow-[0_16px_40px_-32px_rgba(118,81,165,0.6)] sm:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-ink">Today&apos;s progress</p>
              <p className="text-xs font-semibold text-muted-foreground">
                {todays.length === 0 ? 'No tasks planned for today yet' : `${doneToday} of ${todays.length} tasks done`}
              </p>
            </div>
            <span className="text-2xl font-black text-us-deep">{todayPercent}%</span>
          </div>
          <ProgressBar className="mt-3" value={todayPercent} tone="us" label="Today's task progress" />
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-white bg-gradient-to-br from-mine-soft/80 to-white p-4 shadow-[0_16px_40px_-32px_rgba(118,81,165,0.6)]">
          <span className="grid size-11 place-items-center rounded-xl bg-white/90 text-mine-deep">
            <CalendarClock className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-extrabold text-ink">Coming up tomorrow</p>
            <p className="text-xs font-semibold text-muted-foreground">
              {state.tasks.filter((task) => !task.completed && task.dueDate === tomorrow).length} task(s) planned
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-white bg-white/70 p-3 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)] sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full bg-muted p-1" role="tablist" aria-label="Filter tasks">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={filter === tab.value}
              onClick={() => setFilter(tab.value)}
              className={cn(
                'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold transition-colors',
                filter === tab.value ? 'bg-white text-ink shadow-sm' : 'text-muted-foreground hover:text-ink',
              )}
            >
              <tab.icon className="size-3.5" aria-hidden /> {tab.label}
              <span className={cn('rounded-full px-1.5 text-[10px]', filter === tab.value ? 'bg-her-soft text-her-deep' : 'bg-white/70 text-muted-foreground')}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 px-1" role="group" aria-label="Filter by priority">
          {(['all', 'high', 'medium', 'low'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={priorityFilter === value}
              onClick={() => setPriorityFilter(value)}
              className={cn(
                'h-8 rounded-full border px-3 text-xs font-extrabold capitalize transition-colors',
                priorityFilter === value ? 'border-purple bg-lav text-purple-deep' : 'border-border bg-white text-muted-foreground hover:text-ink',
              )}
            >
              {value === 'all' ? 'Any priority' : value}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<ListChecks className="size-7" aria-hidden />}
          title={priorityFilter === 'all' ? emptyCopy[filter].title : 'No tasks with that priority'}
          description={priorityFilter === 'all' ? emptyCopy[filter].description : 'Try choosing “Any priority” or add a new task.'}
          className="py-14"
          action={
            priorityFilter === 'all' && filter !== 'all' ? (
              <button type="button" onClick={() => setFormState({ open: true, task: null })} className={primaryButton}>
                <Plus className="size-4" aria-hidden /> Add a task
              </button>
            ) : priorityFilter !== 'all' ? (
              <button
                type="button"
                onClick={() => setPriorityFilter('all')}
                className="inline-flex h-10 items-center rounded-full bg-her-soft px-4 text-sm font-extrabold text-her-deep transition-colors hover:bg-her/20"
              >
                Show any priority
              </button>
            ) : undefined
          }
        />
      ) : (
        <ul className="space-y-2.5">
          {list.map((task) => (
            <TaskItem key={task.id} task={task} onEdit={(next) => setFormState({ open: true, task: next })} />
          ))}
        </ul>
      )}

      <TaskFormModal
        open={formState.open}
        task={formState.task}
        defaultDate={filter === 'upcoming' ? tomorrow : today}
        onClose={() => setFormState({ open: false, task: null })}
      />
    </div>
  )
}
