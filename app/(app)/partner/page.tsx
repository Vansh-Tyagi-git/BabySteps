'use client'

import { CalendarDays, Clock3, Heart, HeartHandshake, Lock, PartyPopper, Send, Sparkles, Star, Trophy } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { GoalCard } from '@/components/goals/GoalCard'
import { GoalDetailModal } from '@/components/goals/GoalDetailModal'
import { Avatar, EmptyState, PageHeader, Pill, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import { averageProgress, cn, daysUntil, formatDate, relativeDay } from '@/lib/utils'

const CHEER_PRESETS = [
  { emoji: '❤️', text: 'You’ve got this!' },
  { emoji: '⭐', text: 'So proud of you' },
  { emoji: '🎉', text: 'Look at you go!' },
  { emoji: '🌸', text: 'Take a little break — you deserve it.' },
]

export default function PartnerPage() {
  const { state, sendEncouragement, celebrate } = useApp()
  const [openId, setOpenId] = useState<string | null>(null)
  const [customCheer, setCustomCheer] = useState('')

  const partner = state.partner
  const connected = partner.status === 'connected'
  const pending = partner.status === 'pending'
  const partnerName = partner.nickname || 'your partner'
  const myName = state.profile.nickname || state.profile.name

  const partnerGoals = useMemo(
    () => state.goals.filter((goal) => goal.owner === 'partner' && goal.visibility === 'shared'),
    [state.goals],
  )
  const overall = averageProgress(partnerGoals)
  const completed = partnerGoals.filter((goal) => goal.progress >= 100).length

  const wins = useMemo(() => {
    const items: { id: string; title: string; subtitle: string; kind: 'goal' | 'milestone' }[] = []
    for (const goal of partnerGoals) {
      if (goal.progress >= 100) items.push({ id: `goal-${goal.id}`, title: goal.title, subtitle: 'Goal completed', kind: 'goal' })
      for (const milestone of goal.milestones.filter((m) => m.done).slice(-1)) {
        items.push({ id: milestone.id, title: milestone.title, subtitle: `Milestone · ${goal.title}`, kind: 'milestone' })
      }
    }
    return items.slice(0, 5)
  }, [partnerGoals])

  const updates = useMemo(() => {
    return partnerGoals
      .flatMap((goal) => goal.updates.map((update) => ({ ...update, goalTitle: goal.title, goalId: goal.id })))
      .sort((a, b) => (a.at < b.at ? 1 : -1))
      .slice(0, 6)
  }, [partnerGoals])

  const deadlines = useMemo(
    () => [...partnerGoals].sort((a, b) => daysUntil(a.deadline) - daysUntil(b.deadline)).filter((goal) => goal.progress < 100).slice(0, 4),
    [partnerGoals],
  )

  if (!connected) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Partner's Space"
          title="A little window into their world"
          subtitle="When you are connected, this is where you will see the goals your partner chooses to share — and cheer them on."
        />
        <EmptyState
          icon={<HeartHandshake className="size-7" aria-hidden />}
          title={pending ? `Waiting for ${partnerName} to accept` : 'No partner connected yet'}
          description={
            pending
              ? `Your invitation for ${partnerName} is pending. Once they accept, the goals they share and their little wins will show up here.`
              : 'Invite your partner from the connection page. It is completely optional — babysteps works beautifully solo too.'
          }
          className="py-16"
          action={
            <Link href="/connect" className={primaryButton}>
              {pending ? 'View invitation' : 'Connect your partner'}
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Partner's Space"
        title={`${partnerName}’s little world`}
        subtitle={`You only ever see what ${partnerName} chooses to share. Private goals, notes and weekly reviews stay theirs — always.`}
      />

      {/* Partner hero */}
      <section className="relative overflow-hidden rounded-3xl border border-her-soft bg-gradient-to-r from-her-soft/80 via-white to-lav-soft/80 p-5 shadow-[0_24px_60px_-42px_rgba(118,81,165,0.65)] sm:p-6">
        <Heart className="absolute -top-4 right-6 size-24 rotate-[14deg] text-her/10" fill="currentColor" aria-hidden />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="relative shrink-0">
              <Avatar src={partner.avatar || '/images/avatar-shona.png'} name={partnerName} size="xl" className="ring-4" />
              <span className="absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full bg-her text-white ring-2 ring-white">
                <Heart className="size-3.5" fill="currentColor" aria-hidden />
              </span>
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-black tracking-tight text-ink">{partnerName}</h2>
                <Pill tone="pink">Connected</Pill>
              </div>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                {partnerGoals.length} shared goal{partnerGoals.length === 1 ? '' : 's'} · {overall}% average progress · {completed} win{completed === 1 ? '' : 's'}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-purple-deep">
                <Lock className="size-3.5" aria-hidden /> Private goals are never shown here
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => sendEncouragement(`Thinking of you, ${partnerName}. You’re doing better than you think.`, '❤️')}
            className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-her px-5 text-sm font-extrabold text-white shadow-[0_14px_28px_-16px_rgba(244,91,154,0.95)] transition-transform hover:bg-her/90 active:scale-[0.98]"
          >
            <Heart className="size-4" fill="currentColor" aria-hidden /> Send a little love
          </button>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Shared goals */}
        <section className="rounded-3xl border border-white bg-white/70 p-4 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)] sm:p-5 lg:col-span-2" aria-label={`${partnerName}'s shared goals`}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-black tracking-tight text-ink">Goals {partnerName} shares with you</h2>
            <Pill tone="pink">{partnerGoals.length}</Pill>
          </div>
          {partnerGoals.length === 0 ? (
            <EmptyState
              className="mt-4"
              icon={<Sparkles className="size-6" aria-hidden />}
              title="Nothing shared yet"
              description={`When ${partnerName} marks a goal as shared, it will appear here with its progress.`}
            />
          ) : (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {partnerGoals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} onOpen={(next) => setOpenId(next.id)} />
              ))}
            </div>
          )}
          <p className="mt-3 text-xs font-semibold text-muted-foreground">
            Tap a goal to read its milestones and leave a note of encouragement.
          </p>
        </section>

        {/* Cheer box */}
        <section className="flex flex-col rounded-3xl border border-white bg-white/80 p-5 shadow-[0_20px_50px_-36px_rgba(118,81,165,0.55)]" aria-label="Send encouragement">
          <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-ink">
            <span className="grid size-9 place-items-center rounded-xl bg-her-soft text-her-deep">
              <PartyPopper className="size-5" aria-hidden />
            </span>
            Send a cheer
          </h2>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">One tap of kindness. Supporting {partnerName} earns you +5 XP.</p>
          <ul className="mt-3 space-y-1.5">
            {CHEER_PRESETS.map((preset) => (
              <li key={preset.text}>
                <button
                  type="button"
                  onClick={() => sendEncouragement(preset.text, preset.emoji)}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-border/80 bg-white px-3 py-2 text-left text-sm font-bold text-ink transition-colors hover:border-her/40 hover:bg-her-soft/60"
                >
                  <span aria-hidden className="text-base">
                    {preset.emoji}
                  </span>
                  {preset.text}
                </button>
              </li>
            ))}
          </ul>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (!customCheer.trim()) return
              sendEncouragement(customCheer, '❤️')
              setCustomCheer('')
            }}
            className="mt-3 flex gap-2"
          >
            <label htmlFor="custom-cheer" className="sr-only">
              Write your own encouragement
            </label>
            <input
              id="custom-cheer"
              value={customCheer}
              onChange={(event) => setCustomCheer(event.target.value)}
              placeholder="Write your own…"
              maxLength={140}
              className="input-soft h-10 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
            />
            <button type="submit" disabled={!customCheer.trim()} aria-label="Send encouragement" className={cn(primaryButton, 'h-10 shrink-0 px-4')}>
              <Send className="size-4" aria-hidden />
            </button>
          </form>

          {state.encouragements.length > 0 && (
            <div className="mt-4 border-t border-border/70 pt-3">
              <p className="text-[11px] font-extrabold tracking-wide text-muted-foreground uppercase">Cheers you’ve sent</p>
              <ul className="mt-2 space-y-2">
                {state.encouragements.slice(0, 3).map((encouragement) => (
                  <li key={encouragement.id} className="flex items-start gap-2 text-xs">
                    <span aria-hidden className="text-sm leading-none">
                      {encouragement.emoji}
                    </span>
                    <span className="flex-1 font-semibold text-ink/80">{encouragement.text}</span>
                    <span className="shrink-0 font-semibold text-muted-foreground">{relativeDay(encouragement.at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent wins */}
        <section className="rounded-3xl border border-white bg-white/80 p-5 shadow-[0_20px_50px_-36px_rgba(118,81,165,0.55)]" aria-label="Recent achievements">
          <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-ink">
            <span className="grid size-9 place-items-center rounded-xl bg-mine-soft text-mine-deep">
              <Trophy className="size-5" aria-hidden />
            </span>
            Recent wins
          </h2>
          {wins.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
              {partnerName} hasn’t checked off any milestones yet. A little encouragement might help!
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {wins.map((win) => (
                <li key={win.id} className="flex items-center gap-3 rounded-2xl bg-cream/80 px-3.5 py-3">
                  <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', win.kind === 'goal' ? 'bg-her-soft text-her-deep' : 'bg-us-soft text-us-deep')}>
                    {win.kind === 'goal' ? <Trophy className="size-4" aria-hidden /> : <Star className="size-4" aria-hidden />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-ink">{win.title}</p>
                    <p className="truncate text-[11px] font-semibold text-muted-foreground">{win.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sendEncouragement(`Congratulations on “${win.title}” — so proud of you!`, '🎉')
                      celebrate()
                    }}
                    className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-her-deep shadow-sm transition-colors hover:bg-her-soft"
                  >
                    Celebrate
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Progress updates */}
        <section className="rounded-3xl border border-white bg-white/80 p-5 shadow-[0_20px_50px_-36px_rgba(118,81,165,0.55)]" aria-label="Progress updates">
          <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-ink">
            <span className="grid size-9 place-items-center rounded-xl bg-lav-soft text-purple-deep">
              <Clock3 className="size-5" aria-hidden />
            </span>
            Progress updates
          </h2>
          {updates.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
              No updates yet. Updates on shared goals will show up here.
            </p>
          ) : (
            <ul className="mt-4 space-y-3.5">
              {updates.map((update) => {
                const isMine = update.author === 'me'
                return (
                  <li key={update.id} className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className={cn(
                        'grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-black text-white shadow-sm',
                        isMine ? 'bg-purple' : 'bg-her',
                      )}
                    >
                      {(isMine ? myName : partnerName).slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-ink text-pretty">{update.text}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">
                        {isMine ? 'You' : partnerName} · {update.goalTitle} · {relativeDay(update.at)}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Upcoming deadlines */}
      <section className="rounded-3xl border border-white bg-white/80 p-5 shadow-[0_20px_50px_-36px_rgba(118,81,165,0.55)]" aria-label="Upcoming deadlines">
        <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-ink">
          <span className="grid size-9 place-items-center rounded-xl bg-lav-soft text-purple-deep">
            <CalendarDays className="size-5" aria-hidden />
          </span>
          Upcoming deadlines
        </h2>
        {deadlines.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
            No upcoming deadlines on the goals {partnerName} shares.
          </p>
        ) : (
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {deadlines.map((goal) => {
              const days = daysUntil(goal.deadline)
              return (
                <li key={goal.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(goal.id)}
                    className="flex h-full w-full flex-col gap-1.5 rounded-2xl border border-border/80 bg-white px-3.5 py-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-22px_rgba(118,81,165,0.6)]"
                  >
                    <span className="text-sm leading-snug font-extrabold text-ink">{goal.title}</span>
                    <span className="text-xs font-semibold text-muted-foreground">{formatDate(goal.deadline)}</span>
                    <Pill tone={days < 0 ? 'pink' : days <= 14 ? 'amber' : 'purple'} className="mt-auto w-fit">
                      {days < 0 ? `Overdue by ${Math.abs(days)}d` : days === 0 ? 'Due today' : `${days} day${days === 1 ? '' : 's'} left`}
                    </Pill>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <p className="flex items-start gap-2 rounded-2xl bg-lav-soft/70 px-4 py-3 text-xs leading-relaxed font-semibold text-purple-deep">
        <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        Privacy first: only goals {partnerName} marked as shared are shown here. Private goals, private notes and private weekly reviews are never exposed — and with a real backend, Row Level Security enforces the same rule on the server.
      </p>

      <GoalDetailModal goalId={openId} onClose={() => setOpenId(null)} onEdit={() => setOpenId(null)} />
    </div>
  )
}
