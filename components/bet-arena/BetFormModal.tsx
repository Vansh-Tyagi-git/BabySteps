'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Gift, ShieldCheck, Swords } from 'lucide-react'
import { useEffect } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { Modal, primaryButton, softButton } from '@/components/shared/ui'
import { useApp, type BetDraft } from '@/lib/store'
import { cn, todayISO } from '@/lib/utils'
import { betSchema, type BetValues } from '@/lib/validations'

const fieldClass = 'input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20'
const labelClass = 'mb-1.5 block text-sm font-extrabold text-ink'

export function BetFormModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addBet, state } = useApp()
  const partnerName = state.partner.nickname || 'your partner'
  const connected = state.partner.status === 'connected'

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BetValues>({
    resolver: zodResolver(betSchema) as Resolver<BetValues>,
    defaultValues: {
      title: '',
      description: '',
      challenger: 'me',
      target: connected ? 'partner' : 'me',
      deadline: '',
      reward: '',
      proofRequired: false,
      proofNote: '',
      notes: '',
    },
  })

  const target = watch('target')
  const proofRequired = watch('proofRequired')

  useEffect(() => {
    if (!open) {
      return
    }
    reset({
      title: '',
      description: '',
      challenger: 'me',
      target: connected ? 'partner' : 'me',
      deadline: '',
      reward: '',
      proofRequired: false,
      proofNote: '',
      notes: '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const chooseTarget = (value: 'partner' | 'me') => {
    setValue('target', value)
    setValue('challenger', 'me')
  }

  const onSubmit = (values: BetValues) => {
    const draft: BetDraft = {
      title: values.title.trim(),
      description: (values.description ?? '').trim(),
      challenger: 'me',
      target: values.target,
      deadline: values.deadline,
      reward: values.reward.trim(),
      proofRequired: Boolean(values.proofRequired),
      proofNote: (values.proofNote ?? '').trim(),
      notes: (values.notes ?? '').trim(),
    }
    addBet(draft)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Create a friendly challenge"
      description="Keep it playful and kind. Rewards are agreed together, and either of you can cancel respectfully at any time."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="bet-title" className={labelClass}>
            Challenge title
          </label>
          <input id="bet-title" {...register('title')} placeholder="e.g. Finish your DSA course this month" className={fieldClass} aria-invalid={Boolean(errors.title)} />
          {errors.title && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.title.message}</p>}
        </div>

        <div>
          <label htmlFor="bet-description" className={labelClass}>
            Description <span className="font-semibold text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="bet-description"
            {...register('description')}
            rows={2}
            placeholder="What exactly needs to happen?"
            className="input-soft min-h-20 px-3.5 py-2.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20"
          />
        </div>

        <fieldset>
          <legend className={labelClass}>Who is taking this challenge?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={!connected}
              aria-pressed={target === 'partner'}
              onClick={() => chooseTarget('partner')}
              className={cn(
                'rounded-2xl border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                target === 'partner' ? 'border-her bg-her-soft' : 'border-border bg-white hover:bg-muted',
              )}
            >
              <span className="flex items-center gap-2 text-sm font-extrabold text-ink">
                <Swords className="size-4 text-her-deep" aria-hidden /> {partnerName}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {connected ? 'Sends an invitation your partner can accept, decline or negotiate.' : 'Connect a partner to send invitations.'}
              </span>
            </button>
            <button
              type="button"
              aria-pressed={target === 'me'}
              onClick={() => chooseTarget('me')}
              className={cn(
                'rounded-2xl border p-3 text-left transition-colors',
                target === 'me' ? 'border-mine bg-mine-soft' : 'border-border bg-white hover:bg-muted',
              )}
            >
              <span className="flex items-center gap-2 text-sm font-extrabold text-ink">
                <Gift className="size-4 text-mine-deep" aria-hidden /> Myself
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">A personal dare, active right away.</span>
            </button>
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bet-deadline" className={labelClass}>
              Deadline
            </label>
            <input id="bet-deadline" type="date" min={todayISO()} {...register('deadline')} className={fieldClass} aria-invalid={Boolean(errors.deadline)} />
            {errors.deadline && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.deadline.message}</p>}
          </div>
          <div>
            <label htmlFor="bet-reward" className={labelClass}>
              Reward
            </label>
            <input id="bet-reward" {...register('reward')} placeholder="e.g. I’ll plan our next date" className={fieldClass} aria-invalid={Boolean(errors.reward)} />
            {errors.reward && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.reward.message}</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-cream/70 p-3.5">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" {...register('proofRequired')} className="mt-0.5 size-4.5 accent-[#f45b9a]" />
            <span>
              <span className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                <ShieldCheck className="size-4 text-purple" aria-hidden /> Ask for proof
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">A photo, screenshot or note confirming it happened.</span>
            </span>
          </label>
          {proofRequired && (
            <div className="mt-3">
              <label htmlFor="bet-proof" className="sr-only">
                Proof requirement
              </label>
              <input id="bet-proof" {...register('proofNote')} placeholder="What proof would you like?" className={fieldClass} />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="bet-notes" className={labelClass}>
            Additional notes <span className="font-semibold text-muted-foreground">(optional)</span>
          </label>
          <input id="bet-notes" {...register('notes')} placeholder="House rules, playful conditions…" className={fieldClass} />
        </div>

        <p className="rounded-xl bg-lav-soft px-3.5 py-2.5 text-xs font-semibold text-purple-deep">
          No money, no punishments, no public embarrassment — just a friendly nudge and a reward you both agree on.
        </p>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={softButton}>
            Cancel
          </button>
          <button type="submit" className={primaryButton}>
            <Swords className="size-4" aria-hidden /> {target === 'partner' ? 'Send invitation' : 'Start challenge'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
