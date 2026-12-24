'use client'

import { ArrowRight, Check, ListChecks } from 'lucide-react'
import Link from 'next/link'
import { Pill } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import { cn, daysUntil, todayISO } from '@/lib/utils'

const priorityMeta = {
  low: { label: 'Low', tone: 'purple' as const },
  medium: { label: 'Medium', tone: 'amber' as const },
  high: { label: 'High', tone: 'pink' as const },
}

export function TodayTasks() {
  const { state, toggleTask } = useApp()
  const today = todayISO()
  const todays = state.tasks
    .filter((task) => task.dueDate === today || (!task.completed && daysUntil(task.dueDate) < 0))
    .sort((a, b) => Number(a.completed) - Number(b.completed))
  const remaining = todays.filter((task) => !task.completed).length
  const done = todays.length - remaining

  return (
    <section className="flex flex-col rounded-3xl border border-white bg-white/80 p-5 shadow-[0_20px_50px_-36px_rgba(118,81,165,0.55)] backdrop-blur-sm" aria-label="Today's tasks">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-ink">
          <span className="grid size-9 place-items-center rounded-xl bg-us-soft text-us-deep">
            <ListChecks className="size-5" aria-hidden />
          </span>
          Today&apos;s Tasks
        </h2>
        <Pill tone={remaining === 0 ? 'green' : 'amber'}>{todays.length === 0 ? 'Nothing planned' : remaining === 0 ? 'All done!' : `${remaining} remaining`}</Pill>
      </div>

      {todays.length === 0 ? (
        <div className="mt-4 flex flex-1 flex-col items-start justify-center gap-2 rounded-2xl border border-dashed border-border px-4 py-6">
          <p className="text-sm font-extrabold text-ink">A fresh, open day.</p>
          <p className="text-xs text-muted-foreground">Add a tiny task and take your first little step.</p>
          <Link href="/tasks?new=1" className="mt-1 inline-flex items-center gap-1.5 text-sm font-extrabold text-her-deep hover:underline">
            Add a task <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-3.5 flex items-center gap-2 text-xs font-bold text-muted-foreground">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div className="h-full rounded-full bg-us-bar transition-all" style={{ width: `${todays.length ? (done / todays.length) * 100 : 0}%` }} />
            </div>
            <span>
              {done}/{todays.length} done
            </span>
          </div>
          <ul className="mt-3 flex-1 space-y-2">
            {todays.slice(0, 4).map((task) => (
              <li key={task.id} className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-pressed={task.completed}
                  aria-label={task.completed ? `Mark as not done: ${task.title}` : `Complete task: ${task.title}`}
                  className={cn(
                    'grid size-5 shrink-0 place-items-center rounded-full border-2 transition-all active:scale-90',
                    task.completed ? 'border-us-bar bg-us-bar text-white' : 'border-input bg-white text-transparent hover:border-us-bar hover:text-us-bar',
                  )}
                >
                  <Check className="size-3" strokeWidth={3.5} aria-hidden />
                </button>
                <span className={cn('min-w-0 flex-1 truncate text-sm font-bold text-ink', task.completed && 'text-muted-foreground line-through')}>
                  {task.title}
                </span>
                <Pill tone={priorityMeta[task.priority].tone}>{priorityMeta[task.priority].label}</Pill>
                <span className="hidden shrink-0 text-[11px] font-semibold text-muted-foreground sm:inline">
                  {daysUntil(task.dueDate) < 0 ? 'Overdue' : 'Today'}
                </span>
              </li>
            ))}
          </ul>
          <Link href="/tasks" className="mt-3 inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-us-deep hover:underline">
            Open all tasks <ArrowRight className="size-4" aria-hidden />
          </Link>
        </>
      )}
    </section>
  )
}
