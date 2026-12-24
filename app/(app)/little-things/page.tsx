'use client'

import { Camera, Flower2, Gift, HeartHandshake, Mail, Timer, Wand2, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { DreamJar } from '@/components/extras/DreamJar'
import { FocusTogether } from '@/components/extras/FocusTogether'
import { FutureLetters } from '@/components/extras/FutureLetters'
import { MemoryLane } from '@/components/extras/MemoryLane'
import { PromiseWall } from '@/components/extras/PromiseWall'
import { SurpriseMode } from '@/components/extras/SurpriseMode'
import { VirtualGarden } from '@/components/extras/VirtualGarden'
import { PageHeader } from '@/components/shared/ui'
import { cn } from '@/lib/utils'

type ExtrasTab = 'jar' | 'letters' | 'promises' | 'memories' | 'focus' | 'garden' | 'surprise'

const TABS: { value: ExtrasTab; label: string; blurb: string; icon: LucideIcon; tint: string }[] = [
  { value: 'jar', label: 'Dream Jar', blurb: 'Little somedays in a jar', icon: Gift, tint: 'bg-her-soft text-her-deep' },
  { value: 'letters', label: 'Future Letters', blurb: 'Sealed for later', icon: Mail, tint: 'bg-lav-soft text-purple-deep' },
  { value: 'promises', label: 'Promise Wall', blurb: 'The things we mean', icon: HeartHandshake, tint: 'bg-mine-soft text-mine-deep' },
  { value: 'memories', label: 'Memory Lane', blurb: 'Moments worth keeping', icon: Camera, tint: 'bg-her-soft text-her-deep' },
  { value: 'focus', label: 'Focus Together', blurb: 'A shared Pomodoro', icon: Timer, tint: 'bg-us-soft text-us-deep' },
  { value: 'garden', label: 'Virtual Garden', blurb: 'Grows as you grow', icon: Flower2, tint: 'bg-us-soft text-us-deep' },
  { value: 'surprise', label: 'Surprise Mode', blurb: 'A little random love', icon: Wand2, tint: 'bg-lav-soft text-purple-deep' },
]

export default function LittleThingsPage() {
  const [tab, setTab] = useState<ExtrasTab>('jar')
  const active = TABS.find((item) => item.value === tab) ?? TABS[0]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Little Things"
        title="The extras that make it yours"
        subtitle="A dream jar, future letters, a promise wall, focus sessions and a garden that grows with you. Separate, optional, and just for the two of you."
      />

      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        {/* Tab list */}
        <nav aria-label="Little things sections" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:px-0">
          {TABS.map((item) => {
            const selected = tab === item.value
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setTab(item.value)}
                className={cn(
                  'flex shrink-0 items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all lg:w-full',
                  selected
                    ? 'border-white bg-white shadow-[0_16px_36px_-28px_rgba(118,81,165,0.7)]'
                    : 'border-transparent hover:border-white hover:bg-white/60',
                )}
              >
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', selected ? item.tint : 'bg-white/70 text-muted-foreground')}>
                  <item.icon className="size-[18px]" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className={cn('block text-sm font-extrabold whitespace-nowrap lg:whitespace-normal', selected ? 'text-ink' : 'text-ink/70')}>{item.label}</span>
                  <span className="hidden text-[11px] font-semibold text-muted-foreground lg:block">{item.blurb}</span>
                </span>
              </button>
            )
          })}
        </nav>

        {/* Active panel */}
        <section
          key={active.value}
          aria-label={active.label}
          className="rounded-3xl border border-white bg-white/70 p-4 shadow-[0_26px_60px_-46px_rgba(118,81,165,0.65)] backdrop-blur-sm sm:p-5"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className={cn('grid size-11 place-items-center rounded-2xl', active.tint)}>
              <active.icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-base font-black text-ink">{active.label}</p>
              <p className="font-hand text-lg leading-none text-purple">{active.blurb}</p>
            </div>
          </div>

          {tab === 'jar' && <DreamJar />}
          {tab === 'letters' && <FutureLetters />}
          {tab === 'promises' && <PromiseWall />}
          {tab === 'memories' && <MemoryLane />}
          {tab === 'focus' && <FocusTogether />}
          {tab === 'garden' && <VirtualGarden />}
          {tab === 'surprise' && <SurpriseMode />}
        </section>
      </div>
    </div>
  )
}
