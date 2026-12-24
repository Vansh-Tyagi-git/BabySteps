'use client'

import { Gift, Heart, Send, Sparkles, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import { cn, relativeDay } from '@/lib/utils'

const SURPRISES = [
  { emoji: '🌸', title: 'A little bouquet', text: 'I picked up a tiny bouquet on my way home. It’s on the table waiting for you.' },
  { emoji: '☕', title: 'Chai in bed', text: 'Your chai is ready and so is your favourite blanket. Come sit with me.' },
  { emoji: '🎬', title: 'Surprise movie night', text: 'Tonight is movie night — your pick, my snacks, phones away.' },
  { emoji: '💌', title: 'A random love note', text: 'Just so you know: I would choose you again. On a boring Tuesday, in a crowded room, always.' },
  { emoji: '🌟', title: 'One thing I admire', text: 'I do not say it enough — I love how you keep going even on the hard days.' },
  { emoji: '🎁', title: 'A tiny virtual gift', text: 'A little voucher for one lazy Sunday, redeemed whenever you want. No expiry.' },
]

export function SurpriseMode() {
  const { state, sendEncouragement } = useApp()
  const connected = state.partner.status === 'connected'
  const partnerName = state.partner.nickname || 'your partner'
  const [sentIndex, setSentIndex] = useState<number | null>(null)

  const sentSurprises = state.encouragements.filter((encouragement) => SURPRISES.some((surprise) => surprise.emoji === encouragement.emoji))

  const send = (index: number) => {
    const surprise = SURPRISES[index]
    sendEncouragement(surprise.text, surprise.emoji)
    setSentIndex(index)
    window.setTimeout(() => setSentIndex((current) => (current === index ? null : current)), 900)
  }

  if (!connected) {
    return (
      <EmptyState
        className="py-14"
        icon={<Wand2 className="size-7" aria-hidden />}
        title="Surprises are for two"
        description="Connect your partner first, and this is where you can send little virtual gifts, appreciation notes and random surprises."
      />
    )
  }

  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
        Surprise {partnerName} with a random appreciation note, a virtual gift or a tiny plan for tonight. One tap, a lot of warmth.
      </p>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SURPRISES.map((surprise, index) => {
          const justSent = sentIndex === index
          return (
            <li key={surprise.title} className="flex flex-col rounded-3xl border border-white bg-gradient-to-br from-her-soft/60 via-white to-lav-soft/70 p-5 shadow-[0_20px_48px_-38px_rgba(118,81,165,0.6)]">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/90 text-2xl shadow-sm" aria-hidden>
                {surprise.emoji}
              </span>
              <h3 className="mt-3 text-base font-black text-ink">{surprise.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground text-pretty">{surprise.text}</p>
              <button
                type="button"
                onClick={() => send(index)}
                className={cn(
                  'mt-4 inline-flex h-10 w-fit items-center gap-2 rounded-full px-4 text-sm font-extrabold transition-all active:scale-[0.97]',
                  justSent ? 'bg-us-bar text-us-deep' : 'bg-white text-her-deep shadow-sm hover:bg-her-soft',
                )}
              >
                {justSent ? (
                  <>
                    <Sparkles className="size-4" aria-hidden /> Sent!
                  </>
                ) : (
                  <>
                    <Send className="size-4" aria-hidden /> Surprise {partnerName}
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)]" aria-label="Surprises you have sent">
        <h3 className="flex items-center gap-2 text-base font-black text-ink">
          <span className="grid size-9 place-items-center rounded-xl bg-her-soft text-her-deep">
            <Gift className="size-4" aria-hidden />
          </span>
          Surprises you&apos;ve sent
          <Heart className="size-3.5 text-her" fill="currentColor" aria-hidden />
        </h3>
        {sentSurprises.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nothing sent yet. Pick one above — {partnerName} will love it.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {sentSurprises.slice(0, 5).map((encouragement) => (
              <li key={encouragement.id} className="flex items-start gap-3 rounded-2xl bg-cream/80 px-3.5 py-3">
                <span aria-hidden className="text-xl leading-none">
                  {encouragement.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink text-pretty">{encouragement.text}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">Sent to {partnerName} · {relativeDay(encouragement.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs font-semibold text-muted-foreground">
          Demo mode: surprises are saved in this browser and don&apos;t send a real notification yet. Email and push surprises arrive with the backend.
        </p>
      </section>
    </div>
  )
}
