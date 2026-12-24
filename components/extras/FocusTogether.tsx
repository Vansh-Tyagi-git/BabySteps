'use client'

import { Coffee, Pause, Play, RotateCcw, Timer, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Avatar, Pill, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

const FOCUS_SECONDS = 25 * 60
const BREAK_SECONDS = 5 * 60

function formatClock(seconds: number) {
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

export function FocusTogether() {
  const { state, celebrate, toast } = useApp()
  const connected = state.partner.status === 'connected'
  const partnerName = state.partner.nickname || 'your partner'
  const myName = state.profile.nickname || state.profile.name

  const [mode, setMode] = useState<'focus' | 'break'>('focus')
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS)
  const [running, setRunning] = useState(false)
  const [together, setTogether] = useState(true)
  const [sessions, setSessions] = useState(0)

  const total = mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS
  const percent = Math.round(((total - secondsLeft) / total) * 100)
  const ringCircumference = 2 * Math.PI * 44

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(id)
  }, [running])

  useEffect(() => {
    if (secondsLeft !== 0 || !running) return
    setRunning(false)
    if (mode === 'focus') {
      setSessions((count) => count + 1)
      celebrate()
      toast('Focus session complete! You both earned a little break.', 'success')
    } else {
      toast('Break is over — ready when you are.', 'info')
    }
  }, [secondsLeft, running, mode, celebrate, toast])

  const switchMode = (next: 'focus' | 'break') => {
    setMode(next)
    setRunning(false)
    setSecondsLeft(next === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS)
  }

  const reset = () => {
    setRunning(false)
    setSecondsLeft(total)
  }

  const partnerFocusing = connected && running && together && mode === 'focus'

  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
        A shared Pomodoro timer. Start a 25-minute focus session and see whether your partner is focusing with you — quiet company for deep work.
      </p>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-3xl border border-white bg-gradient-to-br from-lav-soft/70 via-white to-her-soft/60 p-5 text-center shadow-[0_24px_60px_-44px_rgba(118,81,165,0.65)] sm:p-7">
          <div className="mx-auto flex w-fit items-center gap-1 rounded-full bg-white/85 p-1" role="group" aria-label="Timer mode">
            {(
              [
                { value: 'focus', label: 'Focus · 25 min' },
                { value: 'break', label: 'Break · 5 min' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={mode === option.value}
                onClick={() => switchMode(option.value)}
                className={cn(
                  'h-9 rounded-full px-4 text-xs font-extrabold transition-colors',
                  mode === option.value ? 'bg-ink text-white' : 'text-muted-foreground hover:text-ink',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="relative mx-auto mt-5 grid size-56 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden>
              <circle cx="50" cy="50" r="44" fill="none" stroke="#ffffff" strokeWidth="7" />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke={mode === 'focus' ? '#f45b9a' : '#a8db65'}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringCircumference - (percent / 100) * ringCircumference}
                className="transition-all duration-500"
              />
            </svg>
            <div role="timer" aria-live="off" aria-label={`${mode === 'focus' ? 'Focus' : 'Break'} timer, ${formatClock(secondsLeft)} remaining`} className="relative flex flex-col items-center">
              <span className="text-5xl font-black tracking-tight text-ink tabular-nums">{formatClock(secondsLeft)}</span>
              <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-extrabold text-muted-foreground">
                {mode === 'focus' ? <Timer className="size-3.5 text-her" aria-hidden /> : <Coffee className="size-3.5 text-us-deep" aria-hidden />}
                {running ? (mode === 'focus' ? 'Focusing…' : 'On a break') : 'Ready when you are'}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2.5">
            <button type="button" onClick={() => setRunning((value) => !value)} className={cn(primaryButton, 'h-12 px-7 text-base')}>
              {running ? (
                <>
                  <Pause className="size-5" aria-hidden /> Pause
                </>
              ) : (
                <>
                  <Play className="size-5" aria-hidden /> {secondsLeft === total ? 'Start focusing' : 'Resume'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-white px-5 text-sm font-extrabold text-ink transition-colors hover:bg-muted"
            >
              <RotateCcw className="size-4" aria-hidden /> Reset
            </button>
          </div>

          <p className="mt-4 text-xs font-semibold text-muted-foreground">
            {sessions === 0 ? 'No sessions finished yet today.' : `${sessions} focus session${sessions === 1 ? '' : 's'} finished — lovely work.`}
          </p>
        </section>

        <section className="flex flex-col gap-4" aria-label="Focus status">
          <label className={cn('flex cursor-pointer items-start gap-3 rounded-3xl border border-white bg-white/85 p-4 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)]', !connected && 'cursor-not-allowed opacity-70')}>
            <input
              type="checkbox"
              checked={together && connected}
              disabled={!connected}
              onChange={(event) => setTogether(event.target.checked)}
              className="mt-0.5 size-4.5 rounded accent-[#f45b9a]"
            />
            <span>
              <span className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                <Users className="size-4 text-purple" aria-hidden /> Focus together with {partnerName}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {connected
                  ? 'Demo: shares your session status with your partner while it runs.'
                  : 'Connect a partner to start focus sessions together.'}
              </span>
            </span>
          </label>

          <div className="rounded-3xl border border-white bg-white/85 p-4 shadow-[0_20px_50px_-40px_rgba(118,81,165,0.6)]">
            <p className="px-1 text-[11px] font-extrabold tracking-wide text-muted-foreground uppercase">Who&apos;s focusing</p>
            <ul className="mt-3 space-y-3">
              <li className="flex items-center gap-3">
                <Avatar src={state.profile.avatar} name={myName} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-ink">{myName} (you)</p>
                  <p className="text-[11px] font-semibold text-muted-foreground">{running ? (mode === 'focus' ? `Focusing · ${formatClock(secondsLeft)} left` : 'Taking a break') : 'Not in a session'}</p>
                </div>
                <Pill tone={running ? (mode === 'focus' ? 'pink' : 'green') : 'neutral'}>{running ? (mode === 'focus' ? 'Focusing' : 'Break') : 'Idle'}</Pill>
              </li>
              <li className="flex items-center gap-3">
                <Avatar src={connected ? state.partner.avatar : undefined} name={partnerName} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-ink">{connected ? partnerName : 'No partner connected'}</p>
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    {partnerFocusing
                      ? `Focusing with you · ${formatClock(secondsLeft)} left`
                      : connected
                        ? together
                          ? 'Waiting for a session to start'
                          : 'Not joining this session'
                        : 'Invite them to focus together'}
                  </p>
                </div>
                <Pill tone={partnerFocusing ? 'pink' : 'neutral'}>{partnerFocusing ? 'Focusing' : 'Idle'}</Pill>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-white bg-gradient-to-br from-mine-soft/70 to-white p-4 text-sm">
            <p className="font-hand text-xl leading-tight text-mine-deep">A tiny focus ritual</p>
            <ol className="mt-2 space-y-1.5 text-xs font-semibold text-ink/75">
              <li>1. Pick one task you can finish in 25 minutes.</li>
              <li>2. Silence notifications and start the timer.</li>
              <li>3. When it rings, stand up, stretch, sip some water.</li>
              <li>4. Tell each other one thing you got done.</li>
            </ol>
          </div>
        </section>
      </div>
    </div>
  )
}
