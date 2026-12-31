'use client'

import { Camera, Plus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { EmptyState, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import { cn, formatDate, todayISO } from '@/lib/utils'

const PHOTO_CHOICES = [
  { src: '/images/hero-couple.webp', label: 'Sunset picnic' },
  { src: '/images/login-sunset.webp', label: 'Rooftop evening' },
  { src: '/images/connect-couple.png', label: 'Cozy clouds' },
  { src: '/images/dashboard-banner.webp', label: 'Starry night' },
]

export function MemoryLane() {
  const { state, addMemory, removeMemory, toast } = useApp()
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(todayISO())
  const [image, setImage] = useState<string | null>(PHOTO_CHOICES[0].src)
  const partnerName = state.partner.nickname || 'Partner'
  const myName = state.profile.nickname || state.profile.name

  const memories = [...state.memories].sort((a, b) => (a.date < b.date ? 1 : -1))

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim()) {
      toast('Give this memory a little title.', 'warn')
      return
    }
    addMemory({ title, note, date, image })
    setTitle('')
    setNote('')
    setDate(todayISO())
  }

  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
        The moments worth keeping — first dates, small victories, ordinary Tuesdays that turned out to be special.
      </p>

      <form onSubmit={submit} className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)]">
        <h3 className="flex items-center gap-2 text-base font-black text-ink">
          <span className="grid size-9 place-items-center rounded-xl bg-her-soft text-her-deep">
            <Camera className="size-4" aria-hidden />
          </span>
          Save a new memory
        </h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label htmlFor="memory-title" className="mb-1.5 block text-sm font-extrabold text-ink">
                Title
              </label>
              <input
                id="memory-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Our first sunset picnic"
                maxLength={70}
                className="input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
              />
            </div>
            <div>
              <label htmlFor="memory-date" className="mb-1.5 block text-sm font-extrabold text-ink">
                When was it?
              </label>
              <input
                id="memory-date"
                type="date"
                value={date}
                max={todayISO()}
                onChange={(event) => setDate(event.target.value)}
                className="input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
              />
            </div>
            <div>
              <label htmlFor="memory-note" className="mb-1.5 block text-sm font-extrabold text-ink">
                A little note
              </label>
              <textarea
                id="memory-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={2}
                maxLength={200}
                placeholder="What made it special?"
                className="input-soft min-h-20 px-3.5 py-2.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
              />
            </div>
          </div>

          <fieldset>
            <legend className="mb-1.5 text-sm font-extrabold text-ink">Pick a picture</legend>
            <div className="grid grid-cols-2 gap-2">
              {PHOTO_CHOICES.map((choice) => {
                const active = image === choice.src
                return (
                  <button
                    key={choice.src}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setImage(choice.src)}
                    className={cn(
                      'relative overflow-hidden rounded-2xl border-2 transition-all',
                      active ? 'border-her shadow-[0_14px_28px_-18px_rgba(244,91,154,0.8)]' : 'border-transparent hover:border-lav',
                    )}
                  >
                    <Image src={choice.src} alt="" width={300} height={180} className="h-24 w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2b1738]/70 to-transparent px-2 py-1 text-left text-[11px] font-extrabold text-white">
                      {choice.label}
                    </span>
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              onClick={() => setImage(null)}
              className={cn('mt-2 h-9 w-full rounded-xl border text-xs font-extrabold transition-colors', image === null ? 'border-her bg-her-soft text-her-deep' : 'border-border bg-white text-muted-foreground hover:text-ink')}
            >
              No picture, just words
            </button>
          </fieldset>
        </div>
        <button type="submit" disabled={!title.trim()} className={cn(primaryButton, 'mt-4')}>
          <Plus className="size-4" aria-hidden /> Save to Memory Lane
        </button>
      </form>

      {memories.length === 0 ? (
        <EmptyState
          className="py-14"
          icon={<Camera className="size-7" aria-hidden />}
          title="No memories saved yet"
          description="Start with something small and recent — a walk, a meal, a laugh. Future you will love reading it."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {memories.map((memory) => {
            const mine = memory.createdBy === 'me'
            return (
              <li key={memory.id} className="overflow-hidden rounded-3xl border border-white bg-white/90 shadow-[0_22px_50px_-38px_rgba(118,81,165,0.6)]">
                {memory.image ? (
                  <div className="relative h-44 w-full">
                    <Image src={memory.image} alt={memory.title} fill sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 92vw" className="object-cover" />
                    <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-purple-deep">
                      {formatDate(memory.date, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                ) : (
                  <div className="flex h-24 items-end bg-gradient-to-br from-lav-soft to-her-soft px-4 pb-3">
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-purple-deep">
                      {formatDate(memory.date, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base leading-snug font-black text-ink text-pretty">{memory.title}</h3>
                    {mine && (
                      <button
                        type="button"
                        onClick={() => removeMemory(memory.id)}
                        aria-label={`Remove memory: ${memory.title}`}
                        className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-her-soft hover:text-her-deep"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    )}
                  </div>
                  {memory.note && <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">{memory.note}</p>}
                  <p className="mt-3 text-[11px] font-bold text-purple-deep">Saved by {mine ? myName : partnerName}</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
