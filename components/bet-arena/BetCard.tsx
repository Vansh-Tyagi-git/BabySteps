'use client'

import { CalendarDays, Check, CircleDollarSign, HandCoins, MessageCircle, Swords, Trophy, Upload, X } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog, Pill } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { Bet, BetStatus } from '@/lib/types'
import { cn, formatDate, daysUntil } from '@/lib/utils'

const statusMeta: Record<BetStatus, { label: string; tone: 'pink' | 'green' | 'amber' | 'purple' | 'neutral' }> = {
  pending: { label: 'Invitation pending', tone: 'amber' },
  active: { label: 'Active', tone: 'green' },
  completed: { label: 'Completed', tone: 'pink' },
  declined: { label: 'Declined', tone: 'neutral' },
  negotiating: { label: 'Negotiating', tone: 'purple' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

const actionBase =
  'inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold transition-all active:scale-[0.97] disabled:opacity-50'
const pinkAction = cn(actionBase, 'bg-her text-white shadow-[0_8px_18px_-10px_rgba(244,91,154,0.9)] hover:bg-her/90')
const softAction = cn(actionBase, 'border border-border bg-white text-ink hover:bg-muted')
const greenAction = cn(actionBase, 'bg-us-bar text-us-deep hover:bg-us-bar/90')
const ghostAction = cn(actionBase, 'text-muted-foreground hover:bg-muted')

export function BetCard({ bet }: { bet: Bet }) {
  const {
    state,
    betRespond,
    betSubmitDone,
    betConfirm,
    betFulfill,
    betCancel,
    betPartnerRespond,
  } = useApp()
  const [confirmCancel, setConfirmCancel] = useState(false)
  const partnerName = state.partner.nickname || 'Partner'
  const connected = state.partner.status === 'connected'
  const meta = statusMeta[bet.status]
  const isMine = bet.target === 'me'
  const targetName = isMine ? (bet.challenger === 'me' ? 'You (personal dare)' : 'You') : partnerName
  const overdue = bet.deadline < new Date().toISOString().slice(0, 10) && (bet.status === 'pending' || bet.status === 'active')
  const Icon = bet.status === 'completed' ? Trophy : Swords

  return (
    <article
      className={cn(
        'rounded-2xl border border-white bg-white/90 p-4 shadow-[0_14px_34px_-26px_rgba(118,81,165,0.6)]',
        bet.status === 'completed' && 'bg-gradient-to-br from-mine-soft/80 via-white to-her-soft/60',
      )}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-mine-soft to-her-soft text-her-deep">
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-[15px] leading-snug font-extrabold text-ink text-pretty">{bet.title}</h3>
            <Pill tone={meta.tone}>{meta.label}</Pill>
          </div>
          {bet.description && <p className="mt-1 text-sm text-muted-foreground text-pretty">{bet.description}</p>}
        </div>
      </div>

      <dl className="mt-3 grid gap-2 rounded-xl bg-cream/80 p-3 text-xs sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <dt className="sr-only">Reward</dt>
          <HandCoins className="mt-0.5 size-3.5 shrink-0 text-her-deep" aria-hidden />
          <dd className="font-semibold text-ink">
            <span className="block text-[10px] font-extrabold tracking-wide text-muted-foreground uppercase">Reward</span>
            {bet.reward}
          </dd>
        </div>
        <div className="flex items-start gap-2">
          <dt className="sr-only">Target and deadline</dt>
          <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-purple" aria-hidden />
          <dd className="font-semibold text-ink">
            <span className="block text-[10px] font-extrabold tracking-wide text-muted-foreground uppercase">For {targetName}</span>
            <span className={cn(overdue && 'text-destructive')}>
              {formatDate(bet.deadline)}
              {!overdue && (bet.status === 'pending' || bet.status === 'active') && daysUntil(bet.deadline) >= 0 && ` · ${daysUntil(bet.deadline)}d left`}
              {overdue && ' · deadline passed'}
            </span>
          </dd>
        </div>
        {bet.proofRequired && (
          <div className="flex items-start gap-2 sm:col-span-2">
            <CircleDollarSign className="mt-0.5 size-3.5 shrink-0 text-us-deep" aria-hidden />
            <dd className="font-semibold text-ink">
              <span className="block text-[10px] font-extrabold tracking-wide text-muted-foreground uppercase">Proof requested</span>
              {bet.proofNote || 'A photo or short note is enough.'}
            </dd>
          </div>
        )}
      </dl>

      {bet.notes && <p className="mt-2.5 text-xs text-muted-foreground italic">“{bet.notes}”</p>}

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {/* Incoming invitation addressed to me */}
        {bet.status === 'pending' && isMine && bet.challenger === 'partner' && (
          <>
            <button type="button" className={pinkAction} onClick={() => betRespond(bet.id, 'accept')}>
              <Check className="size-3.5" aria-hidden /> Accept
            </button>
            <button type="button" className={softAction} onClick={() => betRespond(bet.id, 'negotiate')}>
              <MessageCircle className="size-3.5" aria-hidden /> Negotiate
            </button>
            <button type="button" className={ghostAction} onClick={() => betRespond(bet.id, 'decline')}>
              <X className="size-3.5" aria-hidden /> Decline
            </button>
          </>
        )}

        {/* I invited my partner */}
        {bet.status === 'pending' && bet.target === 'partner' && (
          <>
            <p className="text-xs font-bold text-muted-foreground">Waiting for {partnerName} to respond…</p>
            {connected && (
              <button type="button" className={softAction} onClick={() => betPartnerRespond(bet.id, 'accept')}>
                Demo: {partnerName} accepts
              </button>
            )}
            <button type="button" className={ghostAction} onClick={() => setConfirmCancel(true)}>
              Cancel
            </button>
          </>
        )}

        {/* Negotiating: the challenged partner can still settle it */}
        {bet.status === 'negotiating' && isMine && (
          <>
            <p className="w-full text-xs font-bold text-purple-deep">
              {partnerName} would like to adjust the terms. Talk it over, then accept the updated challenge or let it go.
            </p>
            <button type="button" className={pinkAction} onClick={() => betRespond(bet.id, 'accept')}>
              <Check className="size-3.5" aria-hidden /> Accept terms
            </button>
            <button type="button" className={ghostAction} onClick={() => betRespond(bet.id, 'decline')}>
              <X className="size-3.5" aria-hidden /> Decline
            </button>
          </>
        )}
        {bet.status === 'negotiating' && bet.target === 'partner' && (
          <>
            <p className="text-xs font-bold text-purple-deep">You asked to negotiate. Waiting for {partnerName} to reply.</p>
            <button type="button" className={ghostAction} onClick={() => setConfirmCancel(true)}>
              Cancel
            </button>
          </>
        )}

        {/* Active challenge that I need to complete */}
        {bet.status === 'active' && isMine && !bet.proofSubmitted && (
          <>
            <button type="button" className={pinkAction} onClick={() => betSubmitDone(bet.id)}>
              {bet.proofRequired ? (
                <>
                  <Upload className="size-3.5" aria-hidden /> Submit proof &amp; mark done
                </>
              ) : (
                <>
                  <Check className="size-3.5" aria-hidden /> I did it!
                </>
              )}
            </button>
            {bet.challenger === 'partner' && (
              <button type="button" className={ghostAction} onClick={() => setConfirmCancel(true)}>
                Cancel challenge
              </button>
            )}
          </>
        )}
        {bet.status === 'active' && isMine && bet.proofSubmitted && bet.challenger === 'partner' && (
          <p className="text-xs font-bold text-us-deep">Proof sent — waiting for {partnerName} to confirm.</p>
        )}

        {/* Active challenge where my partner is the one doing it */}
        {bet.status === 'active' && bet.target === 'partner' && (
          <>
            {bet.proofSubmitted ? (
              <button type="button" className={greenAction} onClick={() => betConfirm(bet.id)}>
                <Check className="size-3.5" aria-hidden /> Confirm completion
              </button>
            ) : (
              <>
                <p className="text-xs font-bold text-muted-foreground">{partnerName} is on it!</p>
                {connected && (
                  <button type="button" className={softAction} onClick={() => betConfirm(bet.id)}>
                    Demo: {partnerName} finished it
                  </button>
                )}
              </>
            )}
            <button type="button" className={ghostAction} onClick={() => setConfirmCancel(true)}>
              Cancel
            </button>
          </>
        )}

        {/* Completed, reward still pending */}
        {bet.status === 'completed' && !bet.rewardFulfilled && (
          <>
            <button type="button" className={greenAction} onClick={() => betFulfill(bet.id)}>
              <HandCoins className="size-3.5" aria-hidden /> Mark reward fulfilled
            </button>
            <p className="text-xs font-semibold text-muted-foreground">Winner’s reward: {bet.reward}</p>
          </>
        )}
        {bet.status === 'completed' && bet.rewardFulfilled && (
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-us-deep">
            <Trophy className="size-3.5" aria-hidden /> Completed — reward delivered. Hall of Fame material!
          </p>
        )}

        {bet.status === 'declined' && <p className="text-xs font-semibold text-muted-foreground">Declined kindly. Maybe a smaller challenge next time?</p>}
        {bet.status === 'cancelled' && <p className="text-xs font-semibold text-muted-foreground">Cancelled respectfully. No hard feelings.</p>}
      </div>

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={() => betCancel(bet.id)}
        title="Cancel this challenge?"
        description="Cancelling is always okay. The challenge will be moved out of your active bets, and you can create a new one anytime."
        confirmLabel="Cancel challenge"
        cancelLabel="Keep it going"
        destructive
      />
    </article>
  )
}
