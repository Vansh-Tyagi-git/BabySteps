'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Bell, Check, HeartHandshake, Lock, LogOut, Mail, RefreshCw, Save, Settings as SettingsIcon, Shield, Trash2, User, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { PronounPicker } from '@/components/partner/PronounPicker'
import { Avatar, ConfirmDialog, PageHeader, Pill, primaryButton, softButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { PartnerPronouns } from '@/lib/types'
import { cn } from '@/lib/utils'
import { passwordChangeSchema, type PasswordChangeValues } from '@/lib/validations'

type Section = 'profile' | 'partner' | 'privacy' | 'notifications' | 'account'

const SECTIONS: { value: Section; label: string; icon: typeof User }[] = [
  { value: 'profile', label: 'Profile', icon: User },
  { value: 'partner', label: 'Partner', icon: HeartHandshake },
  { value: 'privacy', label: 'Privacy', icon: Shield },
  { value: 'notifications', label: 'Notifications', icon: Bell },
  { value: 'account', label: 'Account', icon: SettingsIcon },
]

const AVATAR_CHOICES = [
  { src: '/images/avatar-vansh.webp', label: 'Illustration A' },
  { src: '/images/avatar-shona.webp', label: 'Illustration B' },
  { src: '', label: 'My initials' },
]

const fieldClass = 'input-soft h-11 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15'
const labelClass = 'mb-1.5 block text-sm font-extrabold text-ink'

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  description: string
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-border/70 bg-white px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-extrabold text-ink">{label}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground text-pretty">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn('relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors', checked ? 'bg-her' : 'bg-[#e6dcec]')}
      >
        <span className={cn('absolute top-1 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-6' : 'left-1')} />
      </button>
    </div>
  )
}

export default function SettingsPage() {
  const router = useRouter()
  const {
    state,
    updateProfile,
    updateSettings,
    updatePartnerNickname,
    updatePartnerPronouns,
    cancelInvite,
    simulateAcceptInvite,
    disconnectPartner,
    logout,
    deleteAccount,
    resetDemo,
    toast,
  } = useApp()

  const [section, setSection] = useState<Section>('profile')
  const [name, setName] = useState(state.profile.name)
  const [nickname, setNickname] = useState(state.profile.nickname)
  const [email, setEmail] = useState(state.profile.email)
  const [avatar, setAvatar] = useState(state.profile.avatar)
  const [partnerNickname, setPartnerNickname] = useState(state.partner.nickname)
  const [partnerPronouns, setPartnerPronouns] = useState<PartnerPronouns>(state.partner.pronouns ?? '')
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)
  const [confirmCancelInvite, setConfirmCancelInvite] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)

  const partner = state.partner
  const partnerName = partner.nickname || 'your partner'
  const displayName = state.profile.nickname || state.profile.name

  const passwordForm = useForm<PasswordChangeValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { current: '', next: '', confirm: '' },
  })

  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault()
    setProfileError(null)
    if (name.trim().length < 2) {
      setProfileError('Please tell us your name (2+ characters).')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setProfileError('That email doesn’t look right. Try name@example.com')
      return
    }
    updateProfile({
      name: name.trim(),
      nickname: nickname.trim() || name.trim().split(' ')[0],
      email: email.trim().toLowerCase(),
      avatar,
    })
    toast('Profile saved.', 'success')
  }

  const savePartnerDetails = () => {
    if (partnerNickname.trim().length < 2) {
      toast('Nicknames need at least 2 characters.', 'warn')
      return
    }
    updatePartnerNickname(partnerNickname)
    updatePartnerPronouns(partnerPronouns)
    toast('Partner details updated.', 'success')
  }

  const onChangePassword = (values: PasswordChangeValues) => {
    if (state.isDemo && values.current !== 'babysteps') {
      passwordForm.setError('current', { message: 'That is not the demo password. It is “babysteps”.' })
      return
    }
    passwordForm.reset()
    toast('Password change prepared (demo only — nothing is stored securely yet).', 'info')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Settings"
        title="Your account, your rules"
        subtitle="Update how you show up, manage your partner connection, and decide exactly what is shared. Private stays private by default."
      />

      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full bg-white/80 p-1 shadow-[0_12px_30px_-26px_rgba(118,81,165,0.7)] sm:w-fit" role="tablist" aria-label="Settings sections">
        {SECTIONS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={section === item.value}
            onClick={() => setSection(item.value)}
            className={cn(
              'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-colors',
              section === item.value ? 'bg-her text-white shadow-[0_10px_20px_-14px_rgba(244,91,154,0.95)]' : 'text-muted-foreground hover:text-ink',
            )}
          >
            <item.icon className="size-3.5" aria-hidden /> {item.label}
          </button>
        ))}
      </div>

      {/* Profile */}
      {section === 'profile' && (
        <form onSubmit={saveProfile} className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-46px_rgba(118,81,165,0.65)] sm:p-6" noValidate>
          <div className="flex items-center gap-4">
            <Avatar src={avatar} name={name || displayName} size="xl" className="ring-4" />
            <div>
              <h2 className="text-lg font-black text-ink">Your profile</h2>
              <p className="text-sm text-muted-foreground">This is how you appear in your own little universe.</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-name" className={labelClass}>
                Full name
              </label>
              <input id="settings-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={50} className={fieldClass} />
            </div>
            <div>
              <label htmlFor="settings-nickname" className={labelClass}>
                What should we call you?
              </label>
              <input id="settings-nickname" value={nickname} onChange={(event) => setNickname(event.target.value)} maxLength={24} className={fieldClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="settings-email" className={labelClass}>
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <input id="settings-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={cn(fieldClass, 'pl-10')} />
              </div>
            </div>
          </div>

          <fieldset className="mt-5">
            <legend className={labelClass}>Profile picture</legend>
            <div className="flex flex-wrap gap-3">
              {AVATAR_CHOICES.map((choice) => {
                const active = avatar === choice.src
                return (
                  <button
                    key={choice.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAvatar(choice.src)}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition-colors',
                      active ? 'border-her bg-her-soft/50' : 'border-border bg-white hover:border-lav',
                    )}
                  >
                    <Avatar src={choice.src || undefined} name={name || displayName} size="lg" ring={false} />
                    <span className="text-[11px] font-extrabold text-ink">{choice.label}</span>
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Custom photo uploads arrive with cloud storage in the backend version.</p>
          </fieldset>

          {profileError && (
            <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive">
              {profileError}
            </p>
          )}

          <div className="mt-5 flex justify-end">
            <button type="submit" className={primaryButton}>
              <Save className="size-4" aria-hidden /> Save profile
            </button>
          </div>
        </form>
      )}

      {/* Partner */}
      {section === 'partner' && (
        <div className="space-y-4">
          <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-46px_rgba(118,81,165,0.65)] sm:p-6">
            <h2 className="text-lg font-black text-ink">Partner connection</h2>
            {partner.status === 'connected' ? (
              <>
                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar src={partner.avatar} name={partner.nickname} size="lg" className="ring-4" />
                    <div>
                      <p className="flex flex-wrap items-center gap-2 text-base font-black text-ink">
                        {partner.nickname} <Pill tone="green">Connected</Pill>
                      </p>
                      <p className="text-sm text-muted-foreground">{partner.email || 'Invitation accepted'}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setConfirmDisconnect(true)} className="inline-flex h-10 w-fit items-center gap-2 rounded-full px-4 text-sm font-extrabold text-destructive transition-colors hover:bg-destructive/10">
                    <X className="size-4" aria-hidden /> Disconnect partner
                  </button>
                </div>

                <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-border/80 bg-cream/70 p-4">
                  <div>
                    <label htmlFor="settings-partner-nickname" className={labelClass}>
                      What do you call {partner.nickname}?
                    </label>
                    <input
                      id="settings-partner-nickname"
                      value={partnerNickname}
                      onChange={(event) => setPartnerNickname(event.target.value)}
                      maxLength={24}
                      className={fieldClass}
                    />
                    <p className="mt-2 text-xs text-muted-foreground">
                      This name is only how <span className="font-bold">you</span> see them. They choose their own name for you.
                    </p>
                  </div>

                  <PronounPicker
                    value={partnerPronouns}
                    onChange={setPartnerPronouns}
                    helper="Optional. Used for headings like “Her Goals” or “Their Goals”. Leave it on “Use their name” and we’ll write their name instead."
                  />

                  <div className="flex justify-end">
                    <button type="button" onClick={savePartnerDetails} className={cn(primaryButton, 'shrink-0')}>
                      Save partner details
                    </button>
                  </div>
                </div>
              </>
            ) : partner.status === 'pending' ? (
              <div className="mt-4">
                <Pill tone="amber">Invitation pending</Pill>
                <p className="mt-2 text-sm font-bold text-ink">
                  Waiting for {partner.nickname} ({partner.email}) to accept.
                </p>
                <p className="mt-1 text-sm text-muted-foreground text-pretty">
                  No email has been sent — this is a demo invitation stored in your browser. Your partner will only be connected once they accept.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      simulateAcceptInvite()
                      setPartnerNickname(partner.nickname)
                      setPartnerPronouns(partner.pronouns ?? '')
                    }}
                    className={primaryButton}
                  >
                    Demo: {partner.nickname} accepts
                  </button>
                  <button type="button" onClick={() => setConfirmCancelInvite(true)} className={softButton}>
                    Cancel invitation
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <p className="text-sm text-muted-foreground text-pretty">
                  You are not connected to a partner yet. babysteps works perfectly on your own — and you can connect whenever you are ready.
                </p>
                <Link href="/connect" className={cn(primaryButton, 'mt-4')}>
                  <HeartHandshake className="size-4" aria-hidden /> Connect your partner
                </Link>
              </div>
            )}
          </section>

          <p className="flex items-start gap-2 rounded-2xl bg-lav-soft/70 px-4 py-3 text-xs leading-relaxed font-semibold text-purple-deep">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Disconnecting hides everything your partner shared with you, and they will no longer see your shared goals. Nothing is deleted.
          </p>
        </div>
      )}

      {/* Privacy */}
      {section === 'privacy' && (
        <section className="space-y-4 rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-46px_rgba(118,81,165,0.65)] sm:p-6">
          <div>
            <h2 className="text-lg font-black text-ink">Privacy</h2>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">You decide what your partner can see. Private notes, private reviews and private goals are never exposed.</p>
          </div>

          <div>
            <p className={labelClass}>Default visibility for new goals</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  { value: 'private', title: 'Just me', copy: 'New goals start completely private.' },
                  { value: 'shared', title: 'Shared with partner', copy: 'New goals are visible to your partner.' },
                ] as const
              ).map((option) => {
                const active = state.settings.defaultVisibility === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      updateSettings({ defaultVisibility: option.value })
                      toast('Default visibility saved.', 'success')
                    }}
                    className={cn('rounded-2xl border p-3 text-left transition-colors', active ? 'border-her bg-her-soft' : 'border-border bg-white hover:bg-muted')}
                  >
                    <span className="flex items-center gap-2 text-sm font-extrabold text-ink">
                      <span className={cn('grid size-4 place-items-center rounded-full border-2', active ? 'border-her' : 'border-input')}>
                        {active && <span className="size-2 rounded-full bg-her" />}
                      </span>
                      {option.title}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">{option.copy}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Toggle
              checked={state.settings.shareGoals}
              onChange={(value) => {
                updateSettings({ shareGoals: value })
                toast('Privacy preference saved.', 'success')
              }}
              label="Show my shared goals to my partner"
              description="Only goals you mark as “Share with partner” appear in their Partner’s Space."
            />
            <Toggle
              checked={state.settings.shareProgress}
              onChange={(value) => {
                updateSettings({ shareProgress: value })
                toast('Privacy preference saved.', 'success')
              }}
              label="Share my progress updates"
              description="Lets your partner see your milestones and the updates you post on shared goals."
            />
            <Toggle
              checked={state.settings.shareAchievements}
              onChange={(value) => {
                updateSettings({ shareAchievements: value })
                toast('Privacy preference saved.', 'success')
              }}
              label="Share my badges and wins"
              description="Celebrate completed goals and streaks together. Never includes private goals."
            />
            <Toggle
              checked={state.settings.shareTasks}
              onChange={(value) => {
                updateSettings({ shareTasks: value })
                toast('Privacy preference saved.', 'success')
              }}
              label="Share my daily task list"
              description="Off by default. Your personal tasks stay yours unless you turn this on."
            />
          </div>

          <p className="flex items-start gap-2 rounded-2xl bg-us-soft/70 px-4 py-3 text-xs leading-relaxed font-semibold text-us-deep">
            <Shield className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            With a real backend, these rules are enforced with Row Level Security in Postgres — not just hidden in the interface.
          </p>
        </section>
      )}

      {/* Notifications */}
      {section === 'notifications' && (
        <section className="space-y-4 rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-46px_rgba(118,81,165,0.65)] sm:p-6">
          <div>
            <h2 className="text-lg font-black text-ink">Notifications</h2>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">Choose how babysteps taps you on the shoulder. Notification settings are saved right away.</p>
          </div>
          <div className="space-y-2">
            <Toggle
              checked={state.settings.emailNotifications}
              onChange={(value) => {
                updateSettings({ emailNotifications: value })
                toast('Notification setting saved.', 'success')
              }}
              label="Email notifications"
              description="Partner updates, invitations and achievements by email. Delivery starts once the backend is connected."
            />
            <Toggle
              checked={state.settings.inAppNotifications}
              onChange={(value) => {
                updateSettings({ inAppNotifications: value })
                toast('Notification setting saved.', 'success')
              }}
              label="In-app notifications"
              description="The bell in the top bar for partner activity, new shared goals and earned badges."
            />
            <Toggle
              checked={state.settings.reminders}
              onChange={(value) => {
                updateSettings({ reminders: value })
                toast('Notification setting saved.', 'success')
              }}
              label="Deadline reminders"
              description="Gentle reminders before task and goal deadlines arrive."
            />
          </div>
          <p className="rounded-2xl bg-mine-soft/70 px-4 py-3 text-xs leading-relaxed font-semibold text-mine-deep">
            Demo mode: no emails or push notifications are actually sent. Your preferences are saved so they will apply once the backend is connected.
          </p>
        </section>
      )}

      {/* Account */}
      {section === 'account' && (
        <div className="space-y-4">
          <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-46px_rgba(118,81,165,0.65)] sm:p-6">
            <h2 className="text-lg font-black text-ink">Change password</h2>
            <p className="mt-1 text-sm text-muted-foreground">A friendly demo form — no password is stored securely yet.</p>
            <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="mt-4 grid gap-4 sm:grid-cols-3" noValidate>
              <div>
                <label htmlFor="pw-current" className={labelClass}>
                  Current password
                </label>
                <input id="pw-current" type="password" autoComplete="current-password" {...passwordForm.register('current')} className={fieldClass} aria-invalid={Boolean(passwordForm.formState.errors.current)} />
                {passwordForm.formState.errors.current && <p className="mt-1.5 text-xs font-semibold text-destructive">{passwordForm.formState.errors.current.message}</p>}
              </div>
              <div>
                <label htmlFor="pw-next" className={labelClass}>
                  New password
                </label>
                <input id="pw-next" type="password" autoComplete="new-password" {...passwordForm.register('next')} className={fieldClass} aria-invalid={Boolean(passwordForm.formState.errors.next)} />
                {passwordForm.formState.errors.next && <p className="mt-1.5 text-xs font-semibold text-destructive">{passwordForm.formState.errors.next.message}</p>}
              </div>
              <div>
                <label htmlFor="pw-confirm" className={labelClass}>
                  Confirm new password
                </label>
                <input id="pw-confirm" type="password" autoComplete="new-password" {...passwordForm.register('confirm')} className={fieldClass} aria-invalid={Boolean(passwordForm.formState.errors.confirm)} />
                {passwordForm.formState.errors.confirm && <p className="mt-1.5 text-xs font-semibold text-destructive">{passwordForm.formState.errors.confirm.message}</p>}
              </div>
              <div className="sm:col-span-3 sm:flex sm:justify-end">
                <button type="submit" className={primaryButton}>
                  <Check className="size-4" aria-hidden /> Update password
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-46px_rgba(118,81,165,0.65)] sm:p-6">
            <h2 className="text-lg font-black text-ink">Session</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Signed in as <span className="font-bold text-ink">{state.profile.email}</span>{state.isDemo ? ' (demo account)' : ''}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  logout()
                  router.push('/login')
                  toast('You have been signed out.', 'info')
                }}
                className={softButton}
              >
                <LogOut className="size-4" aria-hidden /> Sign out
              </button>
              <button type="button" onClick={() => setConfirmReset(true)} className={softButton}>
                <RefreshCw className="size-4" aria-hidden /> Restore demo data
              </button>
            </div>
          </section>

          <section className="rounded-3xl border border-destructive/25 bg-destructive/5 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-black text-destructive">
              <Trash2 className="size-5" aria-hidden /> Danger zone
            </h2>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              Deleting your account clears your profile, goals, tasks, messages and reviews from this browser. This can’t be undone.
            </p>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-destructive px-5 text-sm font-extrabold text-white transition-colors hover:bg-destructive/90"
            >
              <Trash2 className="size-4" aria-hidden /> Delete my account
            </button>
          </section>
        </div>
      )}

      <ConfirmDialog
        open={confirmDisconnect}
        onClose={() => setConfirmDisconnect(false)}
        onConfirm={() => {
          disconnectPartner()
          toast('Partner disconnected. Shared items are hidden, nothing is deleted.', 'info')
        }}
        title={`Disconnect from ${partner.nickname || 'your partner'}?`}
        description="You will stop seeing each other’s shared goals and updates, and your private space becomes yours alone again. You can reconnect later."
        confirmLabel="Disconnect"
        destructive
      />
      <ConfirmDialog
        open={confirmCancelInvite}
        onClose={() => setConfirmCancelInvite(false)}
        onConfirm={() => {
          cancelInvite()
          toast('Invitation cancelled.', 'info')
        }}
        title="Cancel this invitation?"
        description={`The pending invitation for ${partner.email} will be removed. You can always send a new one later.`}
        confirmLabel="Cancel invitation"
        cancelLabel="Keep it"
        destructive
      />
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemo()
          setSection('profile')
        }}
        title="Restore the demo data?"
        description="Everything will be reset to the original sample account with Vansh and Shona’s goals, tasks, bets and memories. Your current changes in this browser will be replaced."
        confirmLabel="Restore demo data"
        destructive
      />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteAccount()
          router.push('/')
          toast('Account deleted. Your data has been cleared from this browser.', 'info')
        }}
        title="Delete your account?"
        description="Your profile, goals, tasks, bets, messages, memories and reviews will be removed from this browser. You will be taken back to the welcome page. This can’t be undone."
        confirmLabel="Delete my account"
        cancelLabel="Keep my account"
        destructive
      />
    </div>
  )
}
