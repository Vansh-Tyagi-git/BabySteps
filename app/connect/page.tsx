'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Clock3, Heart, Loader2, Mail, Pencil, Sparkles, User } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { PronounPicker } from '@/components/partner/PronounPicker'
import { Logo } from '@/components/shared/Logo'
import { WalkingSplash } from '@/components/shared/WalkingSplash'
import { Avatar, Pill, primaryButton, softButton } from '@/components/shared/ui'
import { partnerPronounLabel } from '@/lib/partner'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { connectPartnerSchema, type ConnectPartnerValues } from '@/lib/validations'

const NICKNAME_CHIPS = ['Shona', 'Babu', 'Baby', 'Chiku']

const inputClass =
  'h-12 w-full rounded-xl border border-input bg-white/90 pr-4 pl-11 text-sm font-semibold text-ink outline-none transition-all placeholder:font-medium placeholder:text-muted-foreground/75 focus:border-her focus:ring-3 focus:ring-her/15 aria-[invalid=true]:border-destructive'

export default function ConnectPage() {
  const router = useRouter()
  const { state, hydrated, connectPartner, cancelInvite, toast } = useApp()
  const [invited, setInvited] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [customMode, setCustomMode] = useState(false)
  const nicknameRef = useRef<HTMLInputElement | null>(null)
  const initializeRef = useRef(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ConnectPartnerValues>({
    resolver: zodResolver(connectPartnerSchema),
    defaultValues: { partnerEmail: '', nickname: '', pronouns: '' },
  })
  const nickname = watch('nickname') ?? ''
  const pronouns = watch('pronouns') ?? ''

  useEffect(() => {
    if (!hydrated) return
    if (!state.session) {
      router.replace('/login')
      return
    }
    if (!initializeRef.current) {
      initializeRef.current = true
      if (state.partner.status === 'pending') {
        setInvited(true)
        setValue('partnerEmail', state.partner.email)
        setValue('nickname', state.partner.nickname)
        setValue('pronouns', state.partner.pronouns ?? '')
      }
    }
  }, [hydrated, state.session, state.partner, router, setValue])

  if (!hydrated || !state.session) return <WalkingSplash />

  const nicknameField = register('nickname')
  const { ref: nicknameRegisterRef, ...nicknameRest } = nicknameField
  const partner = state.partner
  const connected = partner.status === 'connected'

  const skip = () => router.push('/dashboard')

  const onSubmit = (values: ConnectPartnerValues) => {
    setSubmitting(true)
    window.setTimeout(() => {
      connectPartner(values.partnerEmail, values.nickname, values.pronouns)
      setSubmitting(false)
      setInvited(true)
    }, 600)
  }

  const editDetails = () => {
    cancelInvite()
    setInvited(false)
  }

  return (
    <div className="auth-canvas relative min-h-dvh overflow-hidden">
      <Heart className="absolute top-24 left-[6%] hidden size-10 rotate-[-18deg] text-her/45 lg:block animate-float-soft" fill="#f9c3da" strokeWidth={1.5} aria-hidden />
      <Heart className="absolute top-[42%] left-[2%] hidden size-6 rotate-[12deg] text-purple/30 lg:block" fill="#e9ddfb" strokeWidth={1.5} aria-hidden />
      <Heart className="absolute right-[4%] bottom-[14%] hidden size-8 rotate-[16deg] text-purple/30 xl:block" fill="#e9ddfb" strokeWidth={1.5} aria-hidden />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 pt-6 sm:px-8">
        <Logo href="/" size="lg" />
        <button
          type="button"
          onClick={skip}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white bg-white/75 px-4 text-sm font-extrabold text-purple-deep shadow-sm backdrop-blur transition-colors hover:bg-white"
        >
          Skip for now <ArrowRight className="size-4" aria-hidden />
        </button>
      </header>

      <main className="relative z-10 mx-auto grid max-w-7xl gap-8 px-5 pt-6 pb-16 sm:px-8 lg:grid-cols-[1fr_1.04fr] lg:items-center lg:gap-12 lg:pt-2">
        {/* Form card */}
        <section className="order-1 lg:order-2">
          <div className="rounded-[2rem] border border-white bg-white/88 p-5 shadow-[0_38px_90px_-44px_rgba(118,81,165,0.65)] backdrop-blur-xl sm:p-8">
            <AnimatePresence mode="wait">
              {connected ? (
                <motion.div key="connected" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                  <div className="relative mx-auto w-fit">
                    <Avatar src={partner.avatar} name={partner.nickname || 'Partner'} size="xl" />
                    <span className="absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full bg-her text-white ring-2 ring-white">
                      <Heart className="size-3.5" fill="currentColor" aria-hidden />
                    </span>
                  </div>
                  <h1 className="mt-4 text-2xl font-black tracking-tight text-ink text-balance sm:text-3xl">
                    You and {partner.nickname} are connected
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground text-pretty">
                    Your shared space is ready. Shared dreams, updates and cheers are now part of your little universe.
                  </p>
                  <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <Link href="/dashboard" className={primaryButton}>
                      Go to dashboard <ArrowRight className="size-4" aria-hidden />
                    </Link>
                    <Link href="/partner" className={softButton}>
                      Visit {partner.nickname}&apos;s space
                    </Link>
                  </div>
                </motion.div>
              ) : invited ? (
                <motion.div key="invited" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    className="mx-auto grid size-16 place-items-center rounded-full bg-us-soft text-us-deep"
                  >
                    <Check className="size-8" strokeWidth={3} aria-hidden />
                  </motion.span>
                  <Pill tone="amber" className="mt-4">
                    <Clock3 className="size-3" aria-hidden /> Invitation pending
                  </Pill>
                  <h1 className="mt-2 text-2xl font-black tracking-tight text-ink text-balance sm:text-3xl">
                    Invitation ready for {partner.nickname}
                  </h1>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground text-pretty">
                    Your invitation for <span className="font-extrabold text-ink">{partner.email}</span> is set up and waiting for{' '}
                    {partner.nickname} to accept.
                  </p>

                  <dl className="mt-5 space-y-2 rounded-2xl border border-border/80 bg-cream/80 p-4 text-left text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="font-semibold text-muted-foreground">Invited</dt>
                      <dd className="truncate font-extrabold text-ink">{partner.email}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="font-semibold text-muted-foreground">You&apos;ll call them</dt>
                      <dd className="font-extrabold text-her-deep">{partner.nickname}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="font-semibold text-muted-foreground">Pronouns</dt>
                      <dd className="font-extrabold text-ink">{partnerPronounLabel(partner.pronouns) ?? 'Use their name'}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="font-semibold text-muted-foreground">Status</dt>
                      <dd>
                        <Pill tone="amber">Pending acceptance</Pill>
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-4 rounded-2xl bg-lav-soft px-4 py-3 text-left text-xs leading-relaxed font-semibold text-purple-deep">
                    Demo mode: no email has actually been sent. Once the backend is connected, {partner.nickname} will get an email, sign up or log in, and choose to accept. Only after they accept are your accounts connected. You can preview that in Settings → Partner.
                  </p>

                  <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <button type="button" onClick={skip} className={primaryButton}>
                      Go to dashboard <ArrowRight className="size-4" aria-hidden />
                    </button>
                    <button type="button" onClick={editDetails} className={softButton}>
                      <Pencil className="size-4" aria-hidden /> Edit details
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="flex items-center justify-center gap-1.5">
                    <Heart className="size-9 -rotate-12 text-her" fill="#fbd0e3" strokeWidth={2} aria-hidden />
                    <Heart className="size-7 rotate-12 text-purple-deep/70" fill="#e9ddfb" strokeWidth={2} aria-hidden />
                  </div>
                  <h1 className="mt-2 text-center text-2xl font-black tracking-tight text-ink text-balance sm:text-[2rem]">Connect Your Partner</h1>
                  <p className="mx-auto mt-2 max-w-sm text-center text-sm text-muted-foreground text-pretty">
                    Add your partner&apos;s Gmail and choose a cute name to call them!
                  </p>

                  <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
                    <div>
                      <label htmlFor="partner-email" className="mb-1.5 flex items-center gap-2 text-sm font-extrabold text-ink">
                        <Mail className="size-4 text-purple" aria-hidden /> Your partner&apos;s Gmail
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-2.5 grid size-7 -translate-y-1/2 place-items-center rounded-lg bg-her-soft text-[13px] font-black text-her-deep" aria-hidden>
                          M
                        </span>
                        <input
                          id="partner-email"
                          type="email"
                          autoComplete="off"
                          {...register('partnerEmail')}
                          placeholder="example@gmail.com"
                          className={cn(inputClass, 'pl-12')}
                          aria-invalid={Boolean(errors.partnerEmail)}
                          aria-describedby={errors.partnerEmail ? 'partner-email-error' : undefined}
                        />
                      </div>
                      {errors.partnerEmail && (
                        <p id="partner-email-error" className="mt-1.5 text-xs font-semibold text-destructive">
                          {errors.partnerEmail.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="partner-nickname" className="mb-1.5 flex items-center gap-2 text-sm font-extrabold text-ink">
                        <User className="size-4 text-purple" aria-hidden /> How would you like to call them?
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-purple/70" aria-hidden />
                        <input
                          id="partner-nickname"
                          autoComplete="off"
                          {...nicknameRest}
                          ref={(element) => {
                            nicknameRegisterRef(element)
                            nicknameRef.current = element
                          }}
                          placeholder="e.g. Shona, Chiku, Partner…"
                          className={cn(inputClass, 'pr-10')}
                          aria-invalid={Boolean(errors.nickname)}
                          aria-describedby={errors.nickname ? 'partner-nickname-error' : undefined}
                        />
                        <Heart className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-her/50" aria-hidden />
                      </div>
                      {errors.nickname && (
                        <p id="partner-nickname-error" className="mt-1.5 text-xs font-semibold text-destructive">
                          {errors.nickname.message}
                        </p>
                      )}
                    </div>

                    <fieldset>
                      <legend className="mb-2 text-sm font-extrabold text-ink">Or choose a nickname</legend>
                      <div className="flex flex-wrap gap-2">
                        {NICKNAME_CHIPS.map((chip) => {
                          const active = nickname.trim().toLowerCase() === chip.toLowerCase()
                          return (
                            <button
                              key={chip}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                setValue('nickname', chip, { shouldValidate: true, shouldDirty: true })
                                setCustomMode(false)
                              }}
                              className={cn(
                                'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-extrabold transition-colors',
                                active ? 'border-her bg-her-soft text-her-deep' : 'border-lav bg-white/80 text-purple-deep hover:bg-lav-soft',
                              )}
                            >
                              {chip}
                              <Heart className="size-3.5" fill={active ? 'currentColor' : 'none'} aria-hidden />
                            </button>
                          )
                        })}
                        <button
                          type="button"
                          aria-pressed={customMode}
                          onClick={() => {
                            setCustomMode(true)
                            setValue('nickname', '', { shouldDirty: true })
                            nicknameRef.current?.focus()
                          }}
                          className={cn(
                            'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-extrabold transition-colors',
                            customMode ? 'border-purple bg-lav-soft text-purple-deep' : 'border-lav bg-white/80 text-purple-deep hover:bg-lav-soft',
                          )}
                        >
                          <Pencil className="size-3.5" aria-hidden /> Custom
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        The nickname is just how <span className="font-bold">you</span> see them — they&apos;ll pick what to call you.
                      </p>
                    </fieldset>

                    <PronounPicker
                      value={pronouns}
                      onChange={(next) => setValue('pronouns', next, { shouldDirty: true })}
                      helper="Optional. Pick what fits them, or leave it on “Use their name” — headings will simply show their name."
                    />

                    <button type="submit" disabled={submitting} className={cn(primaryButton, 'h-13 w-full text-base')}>
                      {submitting ? (
                        <>
                          <Loader2 className="size-5 animate-spin" aria-hidden /> Preparing your invitation…
                        </>
                      ) : (
                        <>
                          Connect Partner <ArrowRight className="size-[18px]" aria-hidden />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={skip}
                      className="mx-auto block rounded-full px-4 py-1.5 text-sm font-extrabold text-purple-deep underline decoration-purple/30 underline-offset-4 transition-colors hover:bg-lav-soft"
                    >
                      I&apos;ll do it later
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Illustration side */}
        <section className="order-2 lg:order-1">
          <p className="text-center font-hand text-3xl leading-none text-purple-deep sm:text-4xl lg:text-left">
            Let&apos;s connect!
            <Heart className="ml-2 inline-block size-6 -rotate-12 text-her" fill="#f9c3da" strokeWidth={1.5} aria-hidden />
          </p>

          <div className="relative mx-auto mt-4 max-w-md lg:max-w-none">
            <div className="overflow-hidden rounded-[2rem] border-[6px] border-white/90 shadow-[0_40px_80px_-44px_rgba(118,81,165,0.65)]">
              <Image
                src="/images/connect-couple.png"
                alt="Illustration of a smiling couple sitting on clouds with a heart laptop and a sleeping kitten"
                width={1024}
                height={1024}
                priority
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="relative z-10 mx-auto -mt-6 w-[92%] rounded-2xl border border-white bg-white/92 p-4 shadow-[0_24px_50px_-30px_rgba(118,81,165,0.6)] backdrop-blur sm:p-5">
              <p className="text-base font-black text-ink">A stronger journey together</p>
              <ul className="mt-2.5 space-y-2 text-sm font-bold text-ink/80">
                {['Share your dreams and goals', 'Track each other’s progress', 'Grow together, always'].map((line) => (
                  <li key={line} className="flex items-center gap-2.5">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-us-bar text-white">
                      <Check className="size-3" strokeWidth={3.5} aria-hidden />
                    </span>
                    {line}
                    {line.endsWith('always') && <Heart className="size-3.5 text-her" fill="currentColor" aria-hidden />}
                  </li>
                ))}
              </ul>
            </div>
            <Sparkles className="absolute -top-3 right-4 size-7 text-mine animate-float-soft" aria-hidden />
          </div>
        </section>
      </main>
    </div>
  )
}
