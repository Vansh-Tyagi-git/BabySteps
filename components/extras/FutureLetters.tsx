'use client'

import { Lock, Mail, MailOpen, Send } from 'lucide-react'
import { useState } from 'react'
import { EmptyState, Pill, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { FutureLetter } from '@/lib/types'
import { cn, daysUntil, formatDate, todayISO } from '@/lib/utils'

const TO_OPTIONS: { value: FutureLetter['to']; label: string }[] = [
  { value: 'us', label: 'Us, together' },
  { value: 'partner', label: 'My partner' },
  { value: 'myself', label: 'My future self' },
]

export function FutureLetters() {
  const { state, addLetter, openLetter, toast } = useApp()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [to, setTo] = useState<FutureLetter['to']>('us')
  const [unlockDate, setUnlockDate] = useState('')
  const partnerName = state.partner.nickname || 'Partner'

  const myLetters = state.letters.filter((letter) => letter.author === 'me')
  const sealed = myLetters.filter((letter) => !letter.opened && daysUntil(letter.unlockDate) > 0)
  const ready = myLetters.filter((letter) => letter.opened || daysUntil(letter.unlockDate) <= 0)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !body.trim() || !unlockDate) {
      toast('Give your letter a title, a message and a date to unlock.', 'warn')
      return
    }
    addLetter({ title, body, to, unlockDate })
    setTitle('')
    setBody('')
    setUnlockDate('')
    setTo('us')
  }

  const recipientLabel = (letter: FutureLetter) =>
    letter.to === 'us' ? 'To us' : letter.to === 'partner' ? `To ${partnerName}` : 'To my future self'

  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
        Write a letter to your future selves or to your partner, seal it with a date, and it stays locked until that day arrives.
      </p>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        {/* Compose */}
        <form onSubmit={submit} className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)]">
          <h3 className="flex items-center gap-2 text-base font-black text-ink">
            <span className="grid size-9 place-items-center rounded-xl bg-her-soft text-her-deep">
              <Send className="size-4" aria-hidden />
            </span>
            Write a letter
          </h3>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="letter-title" className="mb-1.5 block text-sm font-extrabold text-ink">
                Title
              </label>
              <input
                id="letter-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. To us, on our next anniversary"
                maxLength={80}
                className="input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
              />
            </div>

            <fieldset>
              <legend className="mb-1.5 text-sm font-extrabold text-ink">Who is it for?</legend>
              <div className="flex flex-wrap gap-1.5">
                {TO_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={to === option.value}
                    onClick={() => setTo(option.value)}
                    className={cn(
                      'h-9 rounded-full border px-3.5 text-xs font-extrabold transition-colors',
                      to === option.value ? 'border-her bg-her-soft text-her-deep' : 'border-border bg-white text-muted-foreground hover:text-ink',
                    )}
                  >
                    {option.value === 'partner' ? `My partner (${partnerName})` : option.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="letter-unlock" className="mb-1.5 block text-sm font-extrabold text-ink">
                Unlock on
              </label>
              <input
                id="letter-unlock"
                type="date"
                min={todayISO()}
                value={unlockDate}
                onChange={(event) => setUnlockDate(event.target.value)}
                className="input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
              />
              <p className="mt-1.5 text-xs text-muted-foreground">The letter stays sealed until this date. Choose today to read it right away.</p>
            </div>

            <div>
              <label htmlFor="letter-body" className="mb-1.5 block text-sm font-extrabold text-ink">
                Your message
              </label>
              <textarea
                id="letter-body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={4}
                maxLength={1200}
                placeholder="Dear future us…"
                className="input-soft min-h-28 px-3.5 py-2.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
              />
            </div>

            <button type="submit" className={cn(primaryButton, 'w-full')}>
              <Mail className="size-4" aria-hidden /> Seal letter
            </button>
          </div>
        </form>

        {/* Letters */}
        <div className="space-y-4">
          <section aria-label="Sealed letters">
            <h3 className="mb-2 flex items-center gap-2 px-1 text-sm font-black text-ink">
              <Lock className="size-4 text-purple" aria-hidden /> Sealed for later <span className="font-bold text-muted-foreground">({sealed.length})</span>
            </h3>
            {sealed.length === 0 ? (
              <EmptyState className="py-7" icon={<Lock className="size-5" aria-hidden />} title="No sealed letters" description="Write something today for the you of tomorrow." />
            ) : (
              <ul className="space-y-2.5">
                {sealed.map((letter) => {
                  const days = daysUntil(letter.unlockDate)
                  return (
                    <li key={letter.id} className="flex items-center gap-3 rounded-2xl border border-white bg-gradient-to-r from-lav-soft/80 to-white p-4 shadow-[0_16px_36px_-30px_rgba(118,81,165,0.6)]">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-purple-deep">
                        <Lock className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold text-ink">{letter.title}</p>
                        <p className="text-xs font-semibold text-muted-foreground">
                          {recipientLabel(letter)} · opens {formatDate(letter.unlockDate)}
                        </p>
                      </div>
                      <Pill tone="purple">{days === 1 ? 'Tomorrow' : `${days} days`}</Pill>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section aria-label="Letters ready to open">
            <h3 className="mb-2 flex items-center gap-2 px-1 text-sm font-black text-ink">
              <MailOpen className="size-4 text-her" aria-hidden /> Ready to open <span className="font-bold text-muted-foreground">({ready.length})</span>
            </h3>
            {ready.length === 0 ? (
              <EmptyState className="py-7" icon={<MailOpen className="size-5" aria-hidden />} title="Nothing to open yet" description="When a letter’s date arrives, it will wait for you right here." />
            ) : (
              <ul className="space-y-2.5">
                {ready.map((letter) => {
                  const opened = letter.opened
                  return (
                    <li key={letter.id} className="rounded-2xl border border-white bg-white p-4 shadow-[0_16px_36px_-30px_rgba(118,81,165,0.6)]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-her-soft text-her-deep">
                            <MailOpen className="size-5" aria-hidden />
                          </span>
                          <div>
                            <p className="text-sm font-extrabold text-ink">{letter.title}</p>
                            <p className="text-xs font-semibold text-muted-foreground">
                              {recipientLabel(letter)} · {opened ? `opened ${formatDate(letter.unlockDate)}` : `ready since ${formatDate(letter.unlockDate)}`}
                            </p>
                          </div>
                        </div>
                        {!opened && (
                          <button
                            type="button"
                            onClick={() => openLetter(letter.id)}
                            className="inline-flex h-9 shrink-0 items-center rounded-full bg-her px-4 text-xs font-extrabold text-white shadow-[0_10px_20px_-14px_rgba(244,91,154,0.95)] transition-transform hover:bg-her/90 active:scale-95"
                          >
                            Open letter
                          </button>
                        )}
                      </div>
                      {opened && (
                        <div className="mt-3 rounded-2xl bg-cream/90 px-4 py-3">
                          <p className="font-hand text-xl leading-relaxed whitespace-pre-wrap text-purple-deep">{letter.body}</p>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
