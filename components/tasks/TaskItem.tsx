'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CalendarDays, Check, ChevronDown, Heart, Pencil, Repeat, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Pill } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { Task } from '@/lib/types'
import { cn, daysUntil, formatDue } from '@/lib/utils'

const priorityMeta = {
  low: { label: 'Low', tone: 'purple' as const },
  medium: { label: 'Medium', tone: 'amber' as const },
  high: { label: 'High', tone: 'pink' as const },
}

export function TaskItem({ task, onEdit }: { task: Task; onEdit?: (task: Task) => void }) {
  const { state, toggleTask, toggleSubtask, deleteTask } = useApp()
  const [expanded, setExpanded] = useState(false)
  const [pop, setPop] = useState(false)
  const isPartner = task.owner === 'partner'
  const partnerName = state.partner.nickname || 'Partner'
  const doneSubtasks = task.subtasks.filter((s) => s.done).length
  const overdue = !task.completed && daysUntil(task.dueDate) < 0

  const handleToggle = () => {
    if (isPartner) return
    toggleTask(task.id)
    if (!task.completed) {
      setPop(true)
      setTimeout(() => setPop(false), 800)
    }
  }

  return (
    <li
      className={cn(
        'rounded-2xl border border-white bg-white/90 p-3.5 shadow-[0_8px_20px_-18px_rgba(118,81,165,0.6)] transition-colors',
        task.completed && 'bg-white/65',
      )}
    >
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={handleToggle}
            disabled={isPartner}
            aria-pressed={task.completed}
            aria-label={task.completed ? `Mark as not done: ${task.title}` : `Complete task: ${task.title}`}
            className={cn(
              'grid size-6 place-items-center rounded-full border-2 transition-all active:scale-90 disabled:cursor-default',
              task.completed ? 'border-us-bar bg-us-bar text-white' : 'border-input bg-white text-transparent hover:border-us-bar hover:text-us-bar',
            )}
          >
            <Check className="size-3.5" strokeWidth={3} aria-hidden />
          </button>
          <AnimatePresence>
            {pop && (
              <motion.span
                className="pointer-events-none absolute -top-3 left-1/2 text-her"
                initial={{ opacity: 0, y: 4, scale: 0.4, x: '-50%' }}
                animate={{ opacity: [0, 1, 1, 0], y: -26, scale: [0.5, 1.15, 1, 0.8], x: '-50%' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
                aria-hidden
              >
                <Heart className="size-4" fill="currentColor" />
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={cn('text-sm leading-snug font-extrabold text-ink', task.completed && 'text-muted-foreground line-through decoration-muted-foreground/50')}>
              {task.title}
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              {isPartner && <Pill tone="pink">{partnerName}</Pill>}
              <Pill tone={priorityMeta[task.priority].tone}>{priorityMeta[task.priority].label}</Pill>
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-muted-foreground">
            <span className={cn('inline-flex items-center gap-1', overdue && 'text-destructive')}>
              <CalendarDays className="size-3.5" aria-hidden />
              {task.completed ? 'Completed' : formatDue(task.dueDate)}
            </span>
            <span>{task.category}</span>
            {task.recurring !== 'none' && (
              <span className="inline-flex items-center gap-1">
                <Repeat className="size-3.5" aria-hidden /> {task.recurring}
              </span>
            )}
            {task.reminder && !isPartner && (
              <span className="inline-flex items-center gap-1">
                <Bell className="size-3.5" aria-hidden /> {task.reminder}
              </span>
            )}
          </div>

          {task.subtasks.length > 0 && (
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                aria-expanded={expanded}
                className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11px] font-extrabold text-purple-deep transition-colors hover:bg-lav-soft"
              >
                {doneSubtasks}/{task.subtasks.length} subtasks
                <ChevronDown className={cn('size-3.5 transition-transform', expanded && 'rotate-180')} aria-hidden />
              </button>
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.ul
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    {task.subtasks.map((subtask) => (
                      <li key={subtask.id} className="flex items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => !isPartner && toggleSubtask(task.id, subtask.id)}
                          disabled={task.completed || isPartner}
                          aria-pressed={subtask.done}
                          aria-label={`${subtask.done ? 'Mark as not done' : 'Mark as done'}: ${subtask.title}`}
                          className={cn(
                            'grid size-4.5 shrink-0 place-items-center rounded-full border-2 transition-colors disabled:cursor-default',
                            subtask.done ? 'border-us-bar bg-us-bar text-white' : 'border-input bg-white text-transparent hover:border-us-bar',
                          )}
                        >
                          <Check className="size-2.5" strokeWidth={3.5} aria-hidden />
                        </button>
                        <span className={cn('text-xs font-semibold', subtask.done ? 'text-muted-foreground line-through' : 'text-ink')}>{subtask.title}</span>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {!isPartner && (
          <div className="flex shrink-0 flex-col gap-0.5 sm:flex-row">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit task: ${task.title}`}
                className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-lav-soft hover:text-purple-deep"
              >
                <Pencil className="size-3.5" aria-hidden />
              </button>
            )}
            <button
              type="button"
              onClick={() => deleteTask(task.id)}
              aria-label={`Delete task: ${task.title}`}
              className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-her-soft hover:text-her-deep"
            >
              <Trash2 className="size-3.5" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </li>
  )
}
