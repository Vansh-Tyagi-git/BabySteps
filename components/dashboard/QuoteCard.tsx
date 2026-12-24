'use client'

import { Heart, Quote, RefreshCw } from 'lucide-react'
import { useState } from 'react'

const QUOTES = [
  'Dream it. Plan it. Do it together.',
  'Small steps, taken together, become a journey.',
  'You do not have to be fast. You just have to keep going — side by side.',
  'Celebrate the tiny wins. They are the ones that build the big ones.',
  'Today’s little effort is tomorrow’s favourite memory.',
]

export function QuoteCard() {
  const [index, setIndex] = useState(0)
  const quote = QUOTES[index]

  return (
    <section className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-her-soft bg-gradient-to-br from-her-soft/70 via-white to-lav-soft/80 p-5 shadow-[0_20px_50px_-36px_rgba(118,81,165,0.55)]" aria-label="Motivational quote">
      <Heart className="absolute -right-4 -bottom-5 size-32 rotate-[14deg] text-her/10" fill="currentColor" aria-hidden />
      <div className="relative flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-ink">
          <span className="grid size-9 place-items-center rounded-xl bg-her-soft text-her-deep">
            <Quote className="size-4" fill="currentColor" aria-hidden />
          </span>
          For us, today
        </h2>
        <button
          type="button"
          onClick={() => setIndex((current) => (current + 1) % QUOTES.length)}
          aria-label="Show another quote"
          className="grid size-9 place-items-center rounded-full bg-white/80 text-purple-deep transition-colors hover:bg-white"
        >
          <RefreshCw className="size-4" aria-hidden />
        </button>
      </div>
      <blockquote className="relative mt-4">
        <p className="font-hand text-[1.75rem] leading-[1.15] text-purple-deep text-pretty">“{quote}”</p>
      </blockquote>
      <div className="relative mt-3 flex items-center justify-between gap-2 text-[11px] font-bold text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Heart className="size-3.5 text-her" fill="currentColor" aria-hidden /> a little note for the two of you
        </span>
        <span aria-live="polite">
          {index + 1}/{QUOTES.length}
        </span>
      </div>
    </section>
  )
}
