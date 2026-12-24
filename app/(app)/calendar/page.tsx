'use client'

import { CalendarDays, ChevronLeft, ChevronRight, Clock, Plus, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { EventFormModal } from '@/components/calendar/EventFormModal'
import { EmptyState, PageHeader, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { CalendarEvent } from '@/lib/types'
import { cn, formatDate, todayISO } from '@/lib/utils'

type EventType = 'mine' | 'partner' | 'shared' | 'date' | 'task' | 'bet'
type FilterValue = 'all' | EventType

interface CalEvent {
  id: string
  title: string
  date: string
  time: string | null
  type: EventType
  note: string
  href?: string
  editable: boolean
  completed?: boolean
}

const TYPE_META: Record<EventType, { label: string; chip: string; dot: string; filterActive: string }> = {
  mine: { label: 'My goals', chip: 'bg-mine-soft text-mine-deep', dot: 'bg-mine', filterActive: 'border-mine bg-mine-soft text-mine-deep' },
  partner: { label: 'Partner', chip: 'bg-her-soft text-her-deep', dot: 'bg-her', filterActive: 'border-her bg-her-soft text-her-deep' },
  shared: { label: 'Shared', chip: 'bg-us-soft text-us-deep', dot: 'bg-us-bar', filterActive: 'border-us-bar bg-us-soft text-us-deep' },
  date: { label: 'Special dates', chip: 'bg-lav text-purple-deep', dot: 'bg-purple', filterActive: 'border-purple bg-lav text-purple-deep' },
  task: { label: 'Tasks', chip: 'bg-lav-soft text-purple-deep', dot: 'bg-purple/45', filterActive: 'border-purple/40 bg-lav-soft text-purple-deep' },
  bet: { label: 'Bets', chip: 'bg-her-soft/70 text-her-deep', dot: 'bg-her/55', filterActive: 'border-her/60 bg-her-soft/70 text-her-deep' },
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function parseISO(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function toISO(date: Date) {
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${mm}-${dd}`
}

function shiftDays(iso: string, days: number) {
  const date = parseISO(iso)
  date.setDate(date.getDate() + days)
  return toISO(date)
}

function shiftMonths(iso: string, months: number) {
  const date = parseISO(iso)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  date.setDate(Math.min(day, lastDay))
  return toISO(date)
}

function monthCells(cursor: string) {
  const anchor = parseISO(cursor)
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1)
  const start = new Date(first)
  start.setDate(1 - first.getDay())
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start)
    day.setDate(start.getDate() + index)
    return toISO(day)
  })
}

function weekCells(cursor: string) {
  const anchor = parseISO(cursor)
  const start = new Date(anchor)
  start.setDate(anchor.getDate() - anchor.getDay())
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start)
    day.setDate(start.getDate() + index)
    return toISO(day)
  })
}

export default function CalendarPage() {
  const { state } = useApp()
  const today = todayISO()
  const [cursor, setCursor] = useState(today)
  const [selectedDate, setSelectedDate] = useState(today)
  const [view, setView] = useState<'month' | 'week'>('month')
  const [filter, setFilter] = useState<FilterValue>('all')
  const [formState, setFormState] = useState<{ open: boolean; event: CalendarEvent | null; date: string }>({
    open: false,
    event: null,
    date: today,
  })

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('new') === '1') {
      setFormState({ open: true, event: null, date: today })
      window.history.replaceState(null, '', '/calendar')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const connected = state.partner.status === 'connected'

  const allEvents = useMemo<CalEvent[]>(() => {
    const items: CalEvent[] = []

    for (const event of state.events) {
      items.push({
        id: event.id,
        title: event.title,
        date: event.date,
        time: event.time,
        type: event.type,
        note: event.note,
        editable: true,
      })
    }
    for (const goal of state.goals) {
      if (goal.owner === 'partner' && (!connected || goal.visibility !== 'shared')) continue
      items.push({
        id: `goal-${goal.id}`,
        title: goal.title,
        date: goal.deadline,
        time: null,
        type: goal.owner === 'me' ? 'mine' : goal.owner === 'shared' ? 'shared' : 'partner',
        note: `Goal deadline · ${goal.progress}% complete`,
        href: goal.owner === 'me' ? '/dreams' : goal.owner === 'shared' ? '/our-dreams' : '/partner',
        editable: false,
      })
    }
    for (const task of state.tasks) {
      if (task.completed) continue
      items.push({
        id: `task-${task.id}`,
        title: task.title,
        date: task.dueDate,
        time: task.reminder,
        type: 'task',
        note: `Task · ${task.priority} priority`,
        href: '/tasks',
        editable: false,
      })
    }
    for (const bet of state.bets) {
      if (bet.status !== 'active' && bet.status !== 'pending') continue
      items.push({
        id: `bet-${bet.id}`,
        title: bet.title,
        date: bet.deadline,
        time: null,
        type: 'bet',
        note: `Bet deadline · ${bet.status === 'pending' ? 'awaiting response' : 'active challenge'}`,
        href: '/bet-arena',
        editable: false,
      })
    }
    return items
  }, [state.events, state.goals, state.tasks, state.bets, connected])

  const visibleEvents = useMemo(
    () => (filter === 'all' ? allEvents : allEvents.filter((event) => event.type === filter)),
    [allEvents, filter],
  )

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalEvent[]>()
    for (const event of visibleEvents) {
      const list = map.get(event.date) ?? []
      list.push(event)
      map.set(event.date, list)
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'))
    }
    return map
  }, [visibleEvents])

  const typeCounts = useMemo(() => {
    const counts: Record<EventType, number> = { mine: 0, partner: 0, shared: 0, date: 0, task: 0, bet: 0 }
    for (const event of allEvents) counts[event.type] += 1
    return counts
  }, [allEvents])

  const selectedEvents = eventsByDate.get(selectedDate) ?? []
  const upcoming = useMemo(
    () =>
      visibleEvents
        .filter((event) => event.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99:99').localeCompare(b.time ?? '99:99'))
        .slice(0, 6),
    [visibleEvents, today],
  )

  const cells = view === 'month' ? monthCells(cursor) : weekCells(cursor)
  const monthAnchor = parseISO(cursor)
  const heading =
    view === 'month'
      ? monthAnchor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : `${formatDate(cells[0], { month: 'short', day: 'numeric' })} – ${formatDate(cells[6], { month: 'short', day: 'numeric' })}`

  const goToday = () => {
    setCursor(today)
    setSelectedDate(today)
  }

  const step = (direction: number) => {
    const next = view === 'month' ? shiftMonths(cursor, direction) : shiftDays(cursor, direction * 7)
    setCursor(next)
    setSelectedDate(next)
  }

  const openNewEvent = (date: string) => setFormState({ open: true, event: null, date })

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Calendar"
        title="Everything that matters, in one place"
        subtitle="Goal deadlines, tasks, bet invitations and all your special dates. Yours in orange, theirs in pink, shared in green — add your own in lavender."
        action={
          <button type="button" onClick={() => openNewEvent(selectedDate)} className={primaryButton}>
            <Plus className="size-4" aria-hidden /> Add event
          </button>
        }
      />

      {/* Filters / legend */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-3xl border border-white bg-white/70 p-3 shadow-[0_20px_50px_-42px_rgba(118,81,165,0.6)]">
        <button
          type="button"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-extrabold transition-colors',
            filter === 'all' ? 'border-ink bg-ink text-white' : 'border-border bg-white text-muted-foreground hover:text-ink',
          )}
        >
          Everything <span className="text-[10px] opacity-80">{allEvents.length}</span>
        </button>
        {(Object.keys(TYPE_META) as EventType[]).map((type) => {
          const meta = TYPE_META[type]
          const active = filter === type
          return (
            <button
              key={type}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(type)}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-extrabold transition-colors',
                active ? meta.filterActive : 'border-border bg-white text-muted-foreground hover:text-ink',
              )}
            >
              <span className={cn('size-2 rounded-full', meta.dot)} aria-hidden />
              {meta.label} <span className="text-[10px] opacity-70">{typeCounts[type]}</span>
            </button>
          )
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        {/* Calendar */}
        <section className="rounded-3xl border border-white bg-white/80 p-4 shadow-[0_24px_60px_-44px_rgba(118,81,165,0.6)] sm:p-5" aria-label="Calendar">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={view === 'month' ? 'Previous month' : 'Previous week'}
                className="grid size-9 place-items-center rounded-full bg-muted text-ink transition-colors hover:bg-her-soft hover:text-her-deep"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <h2 className="min-w-44 text-center text-base font-black text-ink sm:text-lg" aria-live="polite">
                {heading}
              </h2>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={view === 'month' ? 'Next month' : 'Next week'}
                className="grid size-9 place-items-center rounded-full bg-muted text-ink transition-colors hover:bg-her-soft hover:text-her-deep"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goToday}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-white px-3.5 text-xs font-extrabold text-ink transition-colors hover:bg-muted"
              >
                <CalendarDays className="size-3.5" aria-hidden /> Today
              </button>
              <div className="flex items-center gap-1 rounded-full bg-muted p-1" role="group" aria-label="Calendar view">
                {(['month', 'week'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={view === option}
                    onClick={() => setView(option)}
                    className={cn(
                      'h-8 rounded-full px-3.5 text-xs font-extrabold capitalize transition-colors',
                      view === option ? 'bg-white text-ink shadow-sm' : 'text-muted-foreground hover:text-ink',
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 sm:hidden">
            <p className="text-xs font-semibold text-muted-foreground">Tap a day to see what&apos;s on.</p>
          </div>

          {view === 'month' ? (
            <>
              <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[11px] font-extrabold tracking-wide text-muted-foreground uppercase">
                {WEEKDAYS.map((day) => (
                  <span key={day} className="py-1.5">
                    {day.slice(0, 1)}
                    <span className="sr-only">{day}</span>
                  </span>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {cells.map((iso) => {
                  const events = eventsByDate.get(iso) ?? []
                  const inMonth = parseISO(iso).getMonth() === monthAnchor.getMonth()
                  const isToday = iso === today
                  const isSelected = iso === selectedDate
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDate(iso)}
                      aria-pressed={isSelected}
                      aria-label={`${formatDate(iso, { weekday: 'long', month: 'long', day: 'numeric' })}, ${events.length} event${events.length === 1 ? '' : 's'}`}
                      className={cn(
                        'flex min-h-[68px] flex-col rounded-xl border p-1.5 text-left transition-colors sm:min-h-[96px] sm:p-2',
                        isSelected
                          ? 'border-her bg-her-soft/60'
                          : inMonth
                            ? 'border-border/60 bg-white hover:border-her/40 hover:bg-cream'
                            : 'border-transparent bg-muted/40 text-muted-foreground/60 hover:bg-muted/70',
                      )}
                    >
                      <span
                        className={cn(
                          'grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold',
                          isToday ? 'bg-her text-white' : 'text-ink',
                        )}
                      >
                        {parseISO(iso).getDate()}
                      </span>

                      {/* Dots on small screens */}
                      <span className="mt-auto flex flex-wrap gap-0.5 pt-1 sm:hidden">
                        {events.slice(0, 4).map((event) => (
                          <span key={event.id} className={cn('size-1.5 rounded-full', TYPE_META[event.type].dot)} />
                        ))}
                      </span>

                      {/* Chips on larger screens */}
                      <span className="mt-1 hidden flex-1 flex-col gap-1 overflow-hidden sm:flex">
                        {events.slice(0, 2).map((event) => (
                          <span key={event.id} className={cn('truncate rounded-md px-1.5 py-0.5 text-[10px] font-extrabold', TYPE_META[event.type].chip)}>
                            {event.time ? `${event.time} ` : ''}
                            {event.title}
                          </span>
                        ))}
                        {events.length > 2 && <span className="px-1 text-[10px] font-bold text-muted-foreground">+{events.length - 2} more</span>}
                      </span>
                    </button>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="mt-3 overflow-x-auto pb-1">
              <div className="grid min-w-[46rem] grid-cols-7 gap-1.5">
                {cells.map((iso) => {
                  const events = eventsByDate.get(iso) ?? []
                  const isToday = iso === today
                  const isSelected = iso === selectedDate
                  return (
                    <div
                      key={iso}
                      className={cn(
                        'flex min-h-[16rem] flex-col rounded-2xl border p-2',
                        isSelected ? 'border-her bg-her-soft/40' : 'border-border/60 bg-white',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedDate(iso)}
                        aria-pressed={isSelected}
                        className="flex items-center justify-between gap-1 rounded-lg px-1 py-1 text-left"
                      >
                        <span>
                          <span className="block text-[10px] font-extrabold tracking-wide text-muted-foreground uppercase">{WEEKDAYS[parseISO(iso).getDay()]}</span>
                          <span className={cn('grid size-7 place-items-center rounded-full text-sm font-extrabold', isToday ? 'bg-her text-white' : 'text-ink')}>
                            {parseISO(iso).getDate()}
                          </span>
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground">{events.length || ''}</span>
                      </button>
                      <ul className="mt-1.5 space-y-1">
                        {events.map((event) => {
                          const content = (
                            <>
                              <span className={cn('mt-0.5 size-1.5 shrink-0 rounded-full', TYPE_META[event.type].dot)} aria-hidden />
                              <span className="min-w-0">
                                <span className="block text-[11px] leading-snug font-extrabold text-ink">{event.title}</span>
                                {event.time && <span className="block text-[10px] font-semibold text-muted-foreground">{event.time}</span>}
                              </span>
                            </>
                          )
                          return (
                            <li key={event.id}>
                              {event.editable ? (
                                <button
                                  type="button"
                                  onClick={() => setFormState({ open: true, event: originEvent(state.events, event.id), date: event.date })}
                                  className={cn('flex w-full items-start gap-1.5 rounded-lg px-1.5 py-1 text-left', TYPE_META[event.type].chip)}
                                >
                                  {content}
                                </button>
                              ) : (
                                <Link href={event.href ?? '/calendar'} className={cn('flex items-start gap-1.5 rounded-lg px-1.5 py-1', TYPE_META[event.type].chip)}>
                                  {content}
                                </Link>
                              )}
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>

        {/* Day panel + upcoming */}
        <div className="space-y-4">
          <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-44px_rgba(118,81,165,0.6)]" aria-label="Selected day">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-hand text-xl leading-none text-her-deep">{selectedDate === today ? 'Today' : formatDate(selectedDate, { weekday: 'long' })}</p>
                <h3 className="mt-1 text-lg font-black text-ink">{formatDate(selectedDate, { month: 'long', day: 'numeric' })}</h3>
              </div>
              <button
                type="button"
                onClick={() => openNewEvent(selectedDate)}
                aria-label={`Add an event on ${formatDate(selectedDate)}`}
                className="grid size-10 place-items-center rounded-full bg-her text-white shadow-[0_10px_20px_-12px_rgba(244,91,154,0.95)] transition-transform hover:bg-her/90 active:scale-95"
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </div>

            {selectedEvents.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-border px-4 py-5 text-center text-xs font-semibold text-muted-foreground">
                Nothing planned. A quiet day is a nice day too — or add a little something.
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {selectedEvents.map((event) => {
                  const body = (
                    <>
                      <span className={cn('mt-0.5 size-2 shrink-0 rounded-full', TYPE_META[event.type].dot)} aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm leading-snug font-extrabold text-ink">{event.title}</span>
                        <span className="mt-0.5 block text-[11px] font-semibold text-muted-foreground">
                          {TYPE_META[event.type].label}
                          {event.time ? ` · ${event.time}` : ''}
                          {event.note ? ` · ${event.note}` : ''}
                        </span>
                      </span>
                      {event.editable && <span className="text-[10px] font-extrabold text-purple-deep">Edit</span>}
                    </>
                  )
                  return (
                    <li key={event.id}>
                      {event.editable ? (
                        <button
                          type="button"
                          onClick={() => setFormState({ open: true, event: originEvent(state.events, event.id), date: event.date })}
                          className="flex w-full items-start gap-2.5 rounded-2xl border border-border/70 bg-white px-3 py-2.5 text-left transition-colors hover:border-her/40 hover:bg-her-soft/40"
                        >
                          {body}
                        </button>
                      ) : (
                        <Link
                          href={event.href ?? '/calendar'}
                          className="flex items-start gap-2.5 rounded-2xl border border-border/70 bg-white px-3 py-2.5 transition-colors hover:border-her/40 hover:bg-cream"
                        >
                          {body}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-44px_rgba(118,81,165,0.6)]" aria-label="Upcoming events">
            <h3 className="flex items-center gap-2 text-base font-black text-ink">
              <Clock className="size-4 text-purple" aria-hidden /> Coming up
            </h3>
            {upcoming.length === 0 ? (
              <EmptyState
                className="mt-4 py-6"
                icon={<CalendarDays className="size-5" aria-hidden />}
                title="Nothing on the horizon"
                description="Add a date night or an anniversary to look forward to."
              />
            ) : (
              <ul className="mt-3 space-y-2">
                {upcoming.map((event) => {
                  const row = (
                    <>
                      <span className={cn('flex w-11 shrink-0 flex-col items-center rounded-xl px-1 py-1.5', TYPE_META[event.type].chip)}>
                        <span className="text-[9px] font-extrabold tracking-wide uppercase">{formatDate(event.date, { month: 'short' })}</span>
                        <span className="text-base leading-none font-black">{parseISO(event.date).getDate()}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold text-ink">{event.title}</span>
                        <span className="block truncate text-[11px] font-semibold text-muted-foreground">
                          {event.date === today ? 'Today' : formatDate(event.date, { weekday: 'short' })}
                          {event.time ? ` · ${event.time}` : ''}
                        </span>
                      </span>
                    </>
                  )
                  return (
                    <li key={event.id}>
                      {event.editable ? (
                        <button
                          type="button"
                          onClick={() => setFormState({ open: true, event: originEvent(state.events, event.id), date: event.date })}
                          className="flex w-full items-center gap-3 rounded-2xl px-1.5 py-1.5 text-left transition-colors hover:bg-cream"
                        >
                          {row}
                        </button>
                      ) : (
                        <Link href={event.href ?? '/calendar'} className="flex items-center gap-3 rounded-2xl px-1.5 py-1.5 transition-colors hover:bg-cream">
                          {row}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
            <p className="mt-3 flex items-start gap-1.5 rounded-2xl bg-lav-soft/70 px-3 py-2.5 text-[11px] leading-relaxed font-semibold text-purple-deep">
              <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Goal deadlines, open tasks and bet deadlines are added to your calendar automatically. Only deadlines from shared goals are shown for your partner.
            </p>
          </section>
        </div>
      </div>

      <EventFormModal
        open={formState.open}
        event={formState.event}
        defaultDate={formState.date}
        onClose={() => setFormState({ open: false, event: null, date: selectedDate })}
      />
    </div>
  )
}

function originEvent(events: CalendarEvent[], id: string) {
  return events.find((event) => event.id === id) ?? null
}
