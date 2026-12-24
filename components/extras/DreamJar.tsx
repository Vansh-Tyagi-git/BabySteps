'use client'

import { Gift, Plus, Shuffle, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { EmptyState, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { DreamJarItem } from '@/lib/types'
import { cn, relativeDay } from '@/lib/utils'

const CATEGORIES: { value: DreamJarItem['category']; label: string; tint: string }[] = [
  { value: 'date', label: 'Date idea', tint: 'bg-her-soft text-her-deep' },
  { value: 'travel', label: 'Travel', tint: 'bg-lav-soft text-purple-deep' },
  { value: 'dream', label: 'Big dream', tint: 'bg-mine-soft text-mine-deep' },
  { value: 'someday', label: 'Someday', tint: 'bg-us-soft text-us-deep' },
]

export function DreamJar() {
  const { state, addDreamJar, removeDreamJar } = useApp()
  const [text, setText] = useState('')
  const [category, setCategory] = useState<DreamJarItem['category']>('date')
  const [pick, setPick] = useState<DreamJarItem | null>(null)
  const partnerName = state.partner.nickname || 'your partner'
  const myName = state.profile.nickname || state.profile.name

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    addDreamJar(text, category)
    setText('')
  }

  const shuffle = () => {
    if (state.dreamJar.length === 0) return
    const options = state.dreamJar.filter((item) => item.id !== pick?.id)
    const pool = options.length ? options : state.dreamJar
    setPick(pool[Math.floor(Math.random() * pool.length)])
  }

  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
        A jar for all the little somedays: date ideas, places to go, dreams to chase. Add yours, then shake the jar whenever you need a plan.
      </p>

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <form onSubmit={submit} className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)]">
            <label htmlFor="dream-jar-text" className="mb-1.5 block text-sm font-extrabold text-ink">
              Drop a dream into the jar
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="dream-jar-text"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="e.g. Sunrise kayaking at the lake"
                maxLength={90}
                className="input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
              />
              <button type="submit" disabled={!text.trim()} className={cn(primaryButton, 'shrink-0')}>
                <Plus className="size-4" aria-hidden /> Drop it in
              </button>
            </div>
            <fieldset className="mt-3">
              <legend className="mb-1.5 text-xs font-extrabold text-muted-foreground">What kind of dream?</legend>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={category === option.value}
                    onClick={() => setCategory(option.value)}
                    className={cn(
                      'h-8 rounded-full border px-3 text-xs font-extrabold transition-colors',
                      category === option.value ? cn('border-transparent', option.tint) : 'border-border bg-white text-muted-foreground hover:text-ink',
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </form>

          <div className="rounded-3xl border border-white bg-gradient-to-br from-her-soft/70 via-white to-lav-soft/70 p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-hand text-2xl leading-none text-purple-deep">Shake the jar</p>
              <button
                type="button"
                onClick={shuffle}
                disabled={state.dreamJar.length === 0}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-extrabold text-purple-deep shadow-sm transition-colors hover:bg-lav-soft disabled:opacity-50"
              >
                <Shuffle className="size-3.5" aria-hidden /> Pick one for us
              </button>
            </div>
            {pick ? (
              <div className="mt-3 rounded-2xl bg-white/90 p-4 shadow-sm">
                <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold', CATEGORIES.find((c) => c.value === pick.category)?.tint)}>
                  {CATEGORIES.find((c) => c.value === pick.category)?.label}
                </span>
                <p className="mt-2 text-lg font-black text-ink text-pretty">{pick.text}</p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">
                  Added by {pick.addedBy === 'me' ? myName : partnerName} · {relativeDay(pick.at)}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">When you can&apos;t decide, let the jar choose. Tap “Pick one for us”.</p>
            )}
          </div>
        </div>

        <aside className="rounded-3xl border border-white bg-white/85 p-4 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)]" aria-label="Dreams in the jar">
          <h3 className="flex items-center gap-2 px-1 text-sm font-black text-ink">
            <Gift className="size-4 text-her" aria-hidden /> In the jar <span className="font-bold text-muted-foreground">({state.dreamJar.length})</span>
          </h3>
          {state.dreamJar.length === 0 ? (
            <EmptyState className="mt-3 py-8" icon={<Gift className="size-5" aria-hidden />} title="The jar is empty" description="Add a first little someday — a date idea or a place to go." />
          ) : (
            <ul className="mt-3 space-y-2">
              {state.dreamJar.map((item) => {
                const meta = CATEGORIES.find((c) => c.value === item.category)
                const mine = item.addedBy === 'me'
                return (
                  <li key={item.id} className={cn('rounded-2xl border px-3.5 py-2.5', pick?.id === item.id ? 'border-her bg-her-soft/50' : 'border-border/70 bg-white')}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm leading-snug font-extrabold text-ink text-pretty">{item.text}</p>
                      {mine && (
                        <button
                          type="button"
                          onClick={() => removeDreamJar(item.id)}
                          aria-label={`Remove dream: ${item.text}`}
                          className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-her-soft hover:text-her-deep"
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
                      <span className={cn('rounded-full px-2 py-0.5', meta?.tint)}>{meta?.label}</span>
                      {mine ? 'You' : partnerName} · {relativeDay(item.at)}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </aside>
      </div>
    </div>
  )
}
