'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarDays, Clock, Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { Modal, primaryButton, softButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { CalendarEvent } from '@/lib/types'
import { cn, todayISO } from '@/lib/utils'
import { eventSchema, type EventValues } from '@/lib/validations'

const fieldClass = 'input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20'
const labelClass = 'mb-1.5 block text-sm font-extrabold text-ink'

const TYPE_OPTIONS: { value: EventValues['type']; label: string; hint: string; active: string }[] = [
  { value: 'date', label: 'Special date', hint: 'Anniversaries, date nights', active: 'border-purple bg-lav text-purple-deep' },
  { value: 'mine', label: 'Mine', hint: 'Personal reminders', active: 'border-mine bg-mine-soft text-mine-deep' },
  { value: 'partner', label: 'Partner', hint: 'For your partner', active: 'border-her bg-her-soft text-her-deep' },
  { value: 'shared', label: 'Shared', hint: 'For both of you', active: 'border-us-bar bg-us-soft text-us-deep' },
]

export function EventFormModal({
  open,
  onClose,
  event = null,
  defaultDate,
}: {
  open: boolean
  onClose: () => void
  event?: CalendarEvent | null
  defaultDate?: string
}) {
  const { addEvent, updateEvent, deleteEvent, toast } = useApp()
  const isEdit = Boolean(event)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EventValues>({
    resolver: zodResolver(eventSchema) as Resolver<EventValues>,
    defaultValues: { title: '', date: todayISO(), time: '', type: 'date', note: '' },
  })
  const type = watch('type')

  useEffect(() => {
    if (!open) return
    reset({
      title: event?.title ?? '',
      date: event?.date ?? defaultDate ?? todayISO(),
      time: event?.time ?? '',
      type: event && event.type !== 'task' ? event.type : 'date',
      note: event?.note ?? '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, event?.id, defaultDate])

  const onSubmit = (values: EventValues) => {
    const payload = {
      title: values.title.trim(),
      date: values.date,
      time: values.time ? values.time : null,
      type: values.type,
      note: (values.note ?? '').trim(),
    }
    if (isEdit && event) {
      updateEvent(event.id, payload)
    } else {
      addEvent(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={isEdit ? 'Edit event' : 'Add to our calendar'}
      description="Deadlines from goals, tasks and bet invitations appear automatically. Add anniversaries, date nights and reminders here."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="event-title" className={labelClass}>
            What&apos;s happening?
          </label>
          <input id="event-title" {...register('title')} placeholder="e.g. Rooftop dinner" className={fieldClass} aria-invalid={Boolean(errors.title)} />
          {errors.title && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.title.message}</p>}
        </div>

        <fieldset>
          <legend className={labelClass}>Type</legend>
          <div className="grid grid-cols-2 gap-2">
            {TYPE_OPTIONS.map((option) => {
              const active = type === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setValue('type', option.value, { shouldValidate: true })}
                  className={cn(
                    'rounded-xl border p-2.5 text-left transition-colors',
                    active ? option.active : 'border-border bg-white hover:bg-muted',
                  )}
                >
                  <span className="block text-sm font-extrabold">{option.label}</span>
                  <span className="block text-[11px] font-semibold text-muted-foreground">{option.hint}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="event-date" className={labelClass}>
              Date
            </label>
            <div className="relative">
              <input id="event-date" type="date" {...register('date')} className={cn(fieldClass, 'pr-10')} aria-invalid={Boolean(errors.date)} />
              <CalendarDays className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            </div>
            {errors.date && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.date.message}</p>}
          </div>
          <div>
            <label htmlFor="event-time" className={labelClass}>
              Time <span className="font-semibold text-muted-foreground">(optional)</span>
            </label>
            <div className="relative">
              <input id="event-time" type="time" {...register('time')} className={cn(fieldClass, 'pr-10')} />
              <Clock className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="event-note" className={labelClass}>
            Note <span className="font-semibold text-muted-foreground">(optional)</span>
          </label>
          <textarea id="event-note" {...register('note')} rows={2} placeholder="Anything to remember?" className="input-soft min-h-20 px-3.5 py-2.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20" />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
          {isEdit && event ? (
            <button
              type="button"
              onClick={() => {
                deleteEvent(event.id)
                onClose()
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-extrabold text-destructive transition-colors hover:bg-destructive/10"
            >
              <Trash2 className="size-4" aria-hidden /> Delete event
            </button>
          ) : (
            <span className="hidden sm:block" />
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button type="button" onClick={onClose} className={softButton}>
              Cancel
            </button>
            <button type="submit" className={primaryButton}>
              {isEdit ? 'Save changes' : 'Add event'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
