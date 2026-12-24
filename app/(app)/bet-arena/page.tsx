'use client'

import { CheckCircle2, Clock3, HandHeart, ShieldCheck, Sparkles, Swords, Trophy } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { BetCard } from '@/components/bet-arena/BetCard'
import { BetFormModal } from '@/components/bet-arena/BetFormModal'
import { EmptyState, PageHeader, Pill, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import { cn, formatDate } from '@/lib/utils'

type BetTab = 'active' | 'invitations' | 'completed' | 'fame'

const RULES = ['Kind challenges only', 'No money, ever', 'Rewards agreed together', 'Either can cancel respectfully']

export default function BetArenaPage() {
  const { state } = useApp()
  const [formOpen, setFormOpen] = useState(false)

  const partnerName = state.partner.nickname || 'your partner'
  const active = useMemo(() => state.bets.filter((bet) => bet.status === 'active'), [state.bets])
  const invitations = useMemo(
    () => state.bets.filter((bet) => bet.status === 'pending' || bet.status === 'negotiating'),
    [state.bets],
  )
  const completed = useMemo(
    () => state.bets.filter((bet) => bet.status === 'completed' || bet.status === 'declined' || bet.status === 'cancelled'),
    [state.bets],
  )
  const fame = useMemo(() => state.bets.filter((bet) => bet.status === 'completed' && bet.rewardFulfilled), [state.bets])
  const waitingForMe = invitations.filter((bet) => bet.target === 'me' && bet.challenger === 'partner').length

  const [tab, setTab] = useState<BetTab>(() => {
    if (active.length > 0) return 'active'
    if (invitations.length > 0) return 'invitations'
    if (completed.length > 0) return 'completed'
    return 'active'
  })

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('new') === '1') {
      setFormOpen(true)
      window.history.replaceState(null, '', '/bet-arena')
    }
  }, [])

  const tabs: { value: BetTab; label: string; count: number; icon: typeof Swords }[] = [
    { value: 'active', label: 'Active Bets', count: active.length, icon: Swords },
    { value: 'invitations', label: 'Invitations', count: invitations.length, icon: Clock3 },
    { value: 'completed', label: 'Completed', count: completed.length, icon: CheckCircle2 },
    { value: 'fame', label: 'Hall of Fame', count: fame.length, icon: Trophy },
  ]

  const myWins = fame.filter((bet) => bet.target === 'me').length
  const partnerWins = fame.filter((bet) => bet.target === 'partner').length

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Bet Arena"
        title="Friendly dares, happy rewards"
        subtitle="Challenge each other to finish something, agree on a cheerful reward, and cheer when it is done. Nothing is ever about money or punishment."
        action={
          <button type="button" onClick={() => setFormOpen(true)} className={primaryButton}>
            <Swords className="size-4" aria-hidden /> Create a Bet
          </button>
        }
      />

      {/* Arena banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white bg-gradient-to-r from-her-soft via-lav-soft to-mine-soft p-5 shadow-[0_24px_60px_-44px_rgba(118,81,165,0.65)] sm:p-6">
        <Swords className="absolute -top-5 -right-3 size-36 rotate-[18deg] text-white/45" aria-hidden />
        <Trophy className="absolute right-28 -bottom-6 size-24 rotate-[-10deg] text-white/35" aria-hidden />
        <div className="relative">
          <p className="font-hand text-2xl leading-none text-purple-deep">Gentle competition, lots of love</p>
          <p className="mt-1.5 max-w-xl text-sm font-semibold text-ink/75 text-pretty">
            {waitingForMe > 0
              ? `${partnerName} is waiting for your answer on ${waitingForMe} challenge${waitingForMe === 1 ? '' : 's'}. Accept, negotiate or decline — all are okay.`
              : 'A friendly nudge is sometimes all it takes. Make a bet, keep it kind, and celebrate the win together.'}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {RULES.map((rule) => (
              <li key={rule} className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-extrabold text-ink">
                <ShieldCheck className="size-3.5 text-us-deep" aria-hidden /> {rule}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Tabs */}
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full bg-white/80 p-1 shadow-[0_12px_30px_-26px_rgba(118,81,165,0.7)] sm:w-fit" role="tablist" aria-label="Bet sections">
        {tabs.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={cn(
              'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-colors',
              tab === item.value ? 'bg-her text-white shadow-[0_10px_20px_-14px_rgba(244,91,154,0.95)]' : 'text-muted-foreground hover:text-ink',
            )}
          >
            <item.icon className="size-3.5" aria-hidden /> {item.label}
            <span className={cn('rounded-full px-1.5 text-[10px]', tab === item.value ? 'bg-white/25 text-white' : 'bg-muted text-muted-foreground')}>{item.count}</span>
          </button>
        ))}
      </div>

      {/* Active */}
      {tab === 'active' && (
        <div>
          {active.length === 0 ? (
            <EmptyState
              icon={<Swords className="size-7" aria-hidden />}
              title="No active challenges right now"
              description="Create a playful bet or accept an invitation to get the friendly competition started."
              className="py-14"
              action={
                <button type="button" onClick={() => setFormOpen(true)} className={primaryButton}>
                  <Sparkles className="size-4" aria-hidden /> Create a Bet
                </button>
              }
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {active.map((bet) => (
                <BetCard key={bet.id} bet={bet} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Invitations */}
      {tab === 'invitations' && (
        <div>
          {invitations.length === 0 ? (
            <EmptyState
              icon={<Clock3 className="size-7" aria-hidden />}
              title="No pending invitations"
              description="Invitations you send or receive will wait here until they are accepted, negotiated or declined."
              className="py-14"
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {invitations.map((bet) => (
                <BetCard key={bet.id} bet={bet} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Completed */}
      {tab === 'completed' && (
        <div>
          {completed.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="size-7" aria-hidden />}
              title="No finished challenges yet"
              description="Once a challenge is completed (or gently closed), it will be kept here as a little memory."
              className="py-14"
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {completed.map((bet) => (
                <BetCard key={bet.id} bet={bet} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Hall of Fame */}
      {tab === 'fame' && (
        <div className="space-y-4">
          {fame.length === 0 ? (
            <EmptyState
              icon={<Trophy className="size-7" aria-hidden />}
              title="The Hall of Fame is waiting"
              description="When a challenge is completed and the reward has been enjoyed, it earns a place here forever."
              className="py-14"
            />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-2xl border border-white bg-white/85 px-4 py-3.5 shadow-[0_16px_40px_-32px_rgba(118,81,165,0.6)]">
                  <span className="grid size-11 place-items-center rounded-xl bg-mine-soft text-mine-deep">
                    <Trophy className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xl leading-none font-black text-ink">{myWins}</p>
                    <p className="mt-1 text-xs font-bold text-muted-foreground">challenges completed by you</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-white bg-white/85 px-4 py-3.5 shadow-[0_16px_40px_-32px_rgba(118,81,165,0.6)]">
                  <span className="grid size-11 place-items-center rounded-xl bg-her-soft text-her-deep">
                    <Trophy className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xl leading-none font-black text-ink">{partnerWins}</p>
                    <p className="mt-1 text-xs font-bold text-muted-foreground">challenges completed by {partnerName}</p>
                  </div>
                </div>
              </div>

              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {fame.map((bet) => (
                  <li
                    key={bet.id}
                    className="relative overflow-hidden rounded-3xl border border-white bg-gradient-to-br from-mine-soft via-white to-her-soft/70 p-5 shadow-[0_22px_50px_-36px_rgba(118,81,165,0.65)]"
                  >
                    <Trophy className="absolute -top-3 -right-3 size-20 rotate-12 text-mine/25" aria-hidden />
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-extrabold text-mine-deep">
                      <Trophy className="size-3.5" aria-hidden /> Hall of Fame
                    </span>
                    <h3 className="relative mt-3 text-base leading-snug font-black text-ink text-pretty">{bet.title}</h3>
                    <p className="mt-2 flex items-start gap-2 text-sm font-semibold text-ink/80">
                      <HandHeart className="mt-0.5 size-4 shrink-0 text-her-deep" aria-hidden />
                      <span>
                        <span className="block text-[10px] font-extrabold tracking-wide text-muted-foreground uppercase">Reward enjoyed</span>
                        {bet.reward}
                      </span>
                    </p>
                    <p className="mt-3 text-xs font-bold text-muted-foreground">
                      {bet.target === 'me' ? state.profile.nickname || state.profile.name : partnerName} · finished {formatDate(bet.deadline)}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <p className="flex flex-wrap items-center justify-center gap-2 text-center text-xs font-bold text-muted-foreground">
        <ShieldCheck className="size-4 text-us-deep" aria-hidden /> Every challenge here is opt-in, kind and easy to cancel. No automatic penalties, no forced payments.
        {state.isDemo && <Pill tone="purple">Demo helpers are labelled</Pill>}
      </p>

      <BetFormModal open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  )
}
