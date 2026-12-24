'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarDays, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { useFieldArray, useForm, type Resolver } from 'react-hook-form'
import { CATEGORY_META } from '@/components/shared/icons'
import { Modal, primaryButton, softButton } from '@/components/shared/ui'
import { useApp, type GoalDraft } from '@/lib/store'
import type { Goal, Owner } from '@/lib/types'
import { cn, uid } from '@/lib/utils'
import { GOAL_CATEGORIES, goalSchema, type GoalValues } from '@/lib/validations'

const priorityOptions: { value: GoalValues['priority']; label: string; active: string }[] = [
  { value: 'low', label: 'Low', active: 'bg-lav-soft text-purple-deep border-lav' },
  { value: 'medium', label: 'Medium', active: 'bg-mine-soft text-mine-deep border-mine' },
  { value: 'high', label: 'High', active: 'bg-her-soft text-her-deep border-her' },
]

const fieldClass = 'input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20'
const labelClass = 'mb-1.5 block text-sm font-extrabold text-ink'

export function GoalFormModal({
  open,
  onClose,
  owner = 'me',
  goal = null,
}: {
  open: boolean
  onClose: () => void
  owner?: Owner
  goal?: Goal | null
}) {
  const { addGoal, updateGoal, state, toast } = useApp()
  const isShared = owner === 'shared'
  const isEdit = Boolean(goal)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<GoalValues>({
    resolver: zodResolver(goalSchema) as Resolver<GoalValues>,
    defaultValues: { title: '', description: '', category: 'personal', deadline: '', priority: 'medium', visibility: 'private', milestones: [] },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'milestones' })
  const priority = watch('priority')
  const visibility = watch('visibility')

  useEffect(() => {
    if (!open) return
    if (goal) {
      reset({
        title: goal.title,
        description: goal.description,
        category: goal.category,
        deadline: goal.deadline,
        priority: goal.priority,
        visibility: goal.visibility,
        milestones: goal.milestones.map((m) => ({ title: m.title })),
      })
    } else {
      reset({
        title: '',
        description: '',
        category: 'personal',
        deadline: '',
        priority: 'medium',
        visibility: isShared ? 'shared' : state.settings.defaultVisibility,
        milestones: [{ title: '' }],
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, goal?.id])

  const onSubmit = (values: GoalValues) => {
    const titles = values.milestones.map((m) => m.title.trim()).filter(Boolean)
    if (isEdit && goal) {
      const milestones = titles.map((title, index) => {
        const previous = goal.milestones[index]
        if (previous && previous.title === title) return previous
        return { id: uid('ms'), title, done: false }
      })
      updateGoal(goal.id, {
        title: values.title.trim(),
        description: (values.description ?? '').trim(),
        category: values.category,
        deadline: values.deadline,
        priority: values.priority,
        visibility: isShared ? 'shared' : values.visibility,
        milestones,
      })
      toast('Goal updated.', 'success')
    } else {
      const draft: GoalDraft = {
        owner,
        title: values.title.trim(),
        description: (values.description ?? '').trim(),
        category: values.category,
        deadline: values.deadline,
        priority: values.priority,
        visibility: isShared ? 'shared' : values.visibility,
        milestones: titles.map((title) => ({ id: uid('ms'), title, done: false })),
      }
      addGoal(draft)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? 'Edit goal' : isShared ? 'Create a shared goal' : 'New dream'}
      description={
        isShared
          ? 'Shared goals live in “Our Dreams” and both of you can add milestones and updates.'
          : 'Big dreams are built from little steps. Add milestones and watch your progress grow.'
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="goal-title" className={labelClass}>
            Goal title
          </label>
          <input id="goal-title" {...register('title')} placeholder="e.g. Learn to play the guitar" className={fieldClass} aria-invalid={Boolean(errors.title)} />
          {errors.title && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.title.message}</p>}
        </div>

        <div>
          <label htmlFor="goal-description" className={labelClass}>
            Description <span className="font-semibold text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="goal-description"
            {...register('description')}
            rows={2}
            placeholder="Why does this matter to you?"
            className="input-soft min-h-20 px-3.5 py-2.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="goal-category" className={labelClass}>
              Category
            </label>
            <select id="goal-category" {...register('category')} className={cn(fieldClass, 'appearance-none pr-8')}>
              {GOAL_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_META[category].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="goal-deadline" className={labelClass}>
              Target date
            </label>
            <div className="relative">
              <input id="goal-deadline" type="date" {...register('deadline')} className={cn(fieldClass, 'pr-10')} aria-invalid={Boolean(errors.deadline)} />
              <CalendarDays className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            </div>
            {errors.deadline && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.deadline.message}</p>}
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

        {!isShared && (
          <fieldset>
            <legend className={labelClass}>Who can see this?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  { value: 'private', title: 'Just me', copy: 'Stays completely private to you.' },
                  { value: 'shared', title: 'Share with partner', copy: 'Your partner can cheer you on.' },
                ] as const
              ).map((option) => {
                const active = visibility === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setValue('visibility', option.value, { shouldValidate: true })}
                    className={cn(
                      'rounded-2xl border p-3 text-left transition-colors',
                      active ? 'border-her bg-her-soft' : 'border-border bg-white hover:bg-muted',
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm font-extrabold text-ink">
                      <span className={cn('grid size-4 place-items-center rounded-full border-2', active ? 'border-her' : 'border-input')}>
                        {active && <span className="size-2 rounded-full bg-her" />}
                      </span>
                      {option.title}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">{option.copy}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

        <fieldset>
          <div className="mb-1.5 flex items-center justify-between">
            <legend className={labelClass}>
              Milestones <span className="font-semibold text-muted-foreground">(optional)</span>
            </legend>
            <button
              type="button"
              onClick={() => append({ title: '' })}
              disabled={fields.length >= 12}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-extrabold text-her-deep transition-colors hover:bg-her-soft disabled:opacity-50"
            >
              <Plus className="size-3.5" aria-hidden /> Add step
            </button>
          </div>
          <p className="mb-2 text-xs text-muted-foreground">Progress is calculated from your milestones — check them off as you go.</p>
          <div className="space-y-2">
            {fields.length === 0 && (
              <p className="rounded-xl border border-dashed border-border px-3 py-3 text-xs text-muted-foreground">
                No milestones yet. You can still drag your progress manually.
              </p>
            )}
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-lav-soft text-[11px] font-extrabold text-purple-deep">{index + 1}</span>
                <input
                  {...register(`milestones.${index}.title` as const)}
                  placeholder="e.g. Finish module 1"
                  aria-label={`Milestone ${index + 1}`}
                  className="input-soft h-10 px-3 text-sm focus:border-her focus:ring-3 focus:ring-her/20"
                />
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove milestone ${index + 1}`}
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
          <button type="submit" disabled={isSubmitting} className={primaryButton}>
            <Sparkles className="size-4" aria-hidden />
            {isEdit ? 'Save changes' : isShared ? 'Create shared goal' : 'Save goal'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
