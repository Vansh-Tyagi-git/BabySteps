'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ListPlus, Plus, Repeat, Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { useFieldArray, useForm, type Resolver } from 'react-hook-form'
import { Modal, primaryButton, softButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { Task } from '@/lib/types'
import { cn, todayISO } from '@/lib/utils'
import { taskSchema, type TaskValues } from '@/lib/validations'

const TASK_CATEGORIES = ['Study', 'Work', 'Health', 'Home', 'Relationship', 'Personal', 'Finance']
const fieldClass = 'input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20'
const labelClass = 'mb-1.5 block text-sm font-extrabold text-ink'

const priorityOptions: { value: TaskValues['priority']; label: string; active: string }[] = [
  { value: 'low', label: 'Low', active: 'bg-lav-soft text-purple-deep border-lav' },
  { value: 'medium', label: 'Medium', active: 'bg-mine-soft text-mine-deep border-mine' },
  { value: 'high', label: 'High', active: 'bg-her-soft text-her-deep border-her' },
]

export function TaskFormModal({
  open,
  onClose,
  task = null,
  defaultDate,
}: {
  open: boolean
  onClose: () => void
  task?: Task | null
  defaultDate?: string
}) {
  const { addTask, updateTask, toast } = useApp()
  const isEdit = Boolean(task)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<TaskValues>({
    resolver: zodResolver(taskSchema) as Resolver<TaskValues>,
    defaultValues: { title: '', priority: 'medium', dueDate: todayISO(), category: 'Personal', recurring: 'none', reminder: '', subtasks: [] },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'subtasks' })
  const priority = watch('priority')

  useEffect(() => {
    if (!open) return
    reset({
      title: task?.title ?? '',
      priority: task?.priority ?? 'medium',
      dueDate: task?.dueDate ?? defaultDate ?? todayISO(),
      category: task?.category ?? 'Personal',
      recurring: task?.recurring ?? 'none',
      reminder: task?.reminder ?? '',
      subtasks: task?.subtasks.map((s) => ({ title: s.title })) ?? [],
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task?.id, defaultDate])

  const onSubmit = (values: TaskValues) => {
    const draft = {
      title: values.title.trim(),
      priority: values.priority,
      dueDate: values.dueDate,
      category: (values.category ?? 'Personal').trim() || 'Personal',
      recurring: values.recurring,
      reminder: values.reminder ?? '',
      subtasks: values.subtasks.map((s) => s.title.trim()).filter(Boolean),
    }
    if (isEdit && task) {
      updateTask(task.id, draft)
    } else {
      addTask(draft)
      if (draft.title) toast('Task added to your day.', 'success')
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={isEdit ? 'Edit task' : 'Add a task'}
      description="Small steps count. Add a deadline and break it into tiny pieces if it helps."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="task-title" className={labelClass}>
            What needs doing?
          </label>
          <input id="task-title" {...register('title')} placeholder="e.g. Revise chapter 4" className={fieldClass} aria-invalid={Boolean(errors.title)} />
          {errors.title && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.title.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="task-due" className={labelClass}>
              Due date
            </label>
            <input id="task-due" type="date" {...register('dueDate')} className={fieldClass} aria-invalid={Boolean(errors.dueDate)} />
            {errors.dueDate && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.dueDate.message}</p>}
          </div>
          <div>
            <label htmlFor="task-category" className={labelClass}>
              Category
            </label>
            <select id="task-category" {...register('category')} className={cn(fieldClass, 'appearance-none')}>
              {TASK_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset>
          <legend className={labelClass}>Priority</legend>
          <div className="flex gap-2">
            {priorityOptions.map((option) => {
              const active = priority === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setValue('priority', option.value, { shouldValidate: true })}
                  className={cn(
                    'h-10 flex-1 rounded-xl border text-sm font-extrabold transition-colors',
                    active ? option.active : 'border-border bg-white text-muted-foreground hover:bg-muted',
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="task-recurring" className={labelClass}>
              Repeats
            </label>
            <div className="relative">
              <select id="task-recurring" {...register('recurring')} className={cn(fieldClass, 'appearance-none pr-9')}>
                <option value="none">Doesn’t repeat</option>
                <option value="daily">Every day</option>
                <option value="weekly">Every week</option>
              </select>
              <Repeat className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            </div>
          </div>
          <div>
            <label htmlFor="task-reminder" className={labelClass}>
              Reminder <span className="font-semibold text-muted-foreground">(optional)</span>
            </label>
            <input id="task-reminder" type="time" {...register('reminder')} className={fieldClass} />
          </div>
        </div>

        <fieldset>
          <div className="mb-2 flex items-center justify-between">
            <legend className={labelClass}>Subtasks</legend>
            <button
              type="button"
              onClick={() => append({ title: '' })}
              disabled={fields.length >= 10}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-extrabold text-her-deep transition-colors hover:bg-her-soft disabled:opacity-50"
            >
              <Plus className="size-3.5" aria-hidden /> Add subtask
            </button>
          </div>
          <div className="space-y-2">
            {fields.length === 0 && (
              <p className="rounded-xl border border-dashed border-border px-3 py-3 text-xs text-muted-foreground">
                No subtasks yet{fields.length === 0 ? ' — break a big task into small ones.' : '.'}
              </p>
            )}
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <ListPlus className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <input
                  {...register(`subtasks.${index}.title` as const)}
                  placeholder="Small step"
                  aria-label={`Subtask ${index + 1}`}
                  className="input-soft h-10 px-3 text-sm focus:border-her focus:ring-3 focus:ring-her/20"
                />
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove subtask ${index + 1}`}
                  className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-her-soft hover:text-her-deep"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={softButton}>
            Cancel
          </button>
          <button type="submit" className={primaryButton}>
            {isEdit ? 'Save changes' : 'Add task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
