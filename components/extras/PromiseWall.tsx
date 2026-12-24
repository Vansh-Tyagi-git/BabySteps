'use client'

import { Check, HeartHandshake, Plus } from 'lucide-react'
import { useState } from 'react'
import { EmptyState, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import { cn, formatDate } from '@/lib/utils'

const NOTE_TONES = [
  'bg-her-soft/80 text-her-deep',
  'bg-lav-soft text-purple-deep',
  'bg-mine-soft/80 text-mine-deep',
  'bg-us-soft/80 text-us-deep',
]

export function PromiseWall() {
  const { state, addPromise, togglePromiseKept } = useApp()
  const [text, setText] = useState('')
  const partnerName = state.partner.nickname || 'Partner'
  const myName = state.profile.nickname || state.profile.name
  const kept = state.promises.filter((promise) => promise.kept).length

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    addPromise(text)
    setText('')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
          A wall of the little promises that hold you two together. {kept} of {state.promises.length} kept so far.
        </p>
        <form onSubmit={submit} className="flex w-full gap-2 sm:max-w-md">
          <label htmlFor="promise-text" className="sr-only">
            Add a promise
          </label>
          <input
            id="promise-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="I promise to…"
            maxLength={120}
            className="input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
          />
          <button type="submit" disabled={!text.trim()} className={cn(primaryButton, 'shrink-0 px-4')}>
            <Plus className="size-4" aria-hidden /> Add
          </button>
        </form>
      </div>

      {state.promises.length === 0 ? (
        <EmptyState
          className="py-14"
          icon={<HeartHandshake className="size-7" aria-hidden />}
          title="The wall is waiting for its first promise"
          description="Something small and true — “I promise to listen first.” — is the perfect place to start."
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {state.promises.map((promise, index) => {
            const mine = promise.madeBy === 'me'
            const tone = NOTE_TONES[index % NOTE_TONES.length]
            return (
              <li
                key={promise.id}
                className={cn(
                  'flex flex-col rounded-2xl border border-white p-4 shadow-[0_18px_40px_-32px_rgba(118,81,165,0.65)] transition-transform hover:-translate-y-0.5',
                  tone,
                  index % 3 === 0 && 'sm:rotate-[-0.6deg]',
                  index % 3 === 1 && 'sm:rotate-[0.5deg]',
                )}
              >
                <p className="font-hand text-[1.55rem] leading-[1.2] text-ink text-pretty">“{promise.text}”</p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-ink/60">
                    {mine ? myName : partnerName} · {formatDate(promise.at, { month: 'short', day: 'numeric' })}
                  </span>
                  {mine ? (
                    <button
                      type="button"
                      onClick={() => togglePromiseKept(promise.id)}
                      aria-pressed={promise.kept}
                      className={cn(
                        'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-extrabold transition-colors',
                        promise.kept ? 'bg-us-bar text-us-deep' : 'bg-white/80 text-muted-foreground hover:text-ink',
                      )}
                    >
                      <Check className="size-3.5" strokeWidth={3} aria-hidden /> {promise.kept ? 'Kept' : 'Mark as kept'}
                    </button>
                  ) : (
                    <span
                      className={cn(
                        'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-extrabold',
                        promise.kept ? 'bg-us-bar text-us-deep' : 'bg-white/80 text-muted-foreground',
                      )}
                    >
                      <Check className="size-3.5" strokeWidth={3} aria-hidden /> {promise.kept ? 'Kept' : 'Still a promise'}
                    </span>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
