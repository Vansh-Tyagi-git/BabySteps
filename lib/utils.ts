import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Goal, GoalStatus, Milestone } from '@/lib/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`
}

export function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value))
}

function toDate(value: string | Date) {
  if (value instanceof Date) return value
  const [y, m, d] = value.split('T')[0].split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function isoDate(value: string | Date) {
  const d = toDate(value)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export function todayISO() {
  return isoDate(new Date())
}

export function addDays(days: number, from: string | Date = new Date()) {
  const d = toDate(from)
  d.setDate(d.getDate() + days)
  return isoDate(d)
}

export function addMinutes(minutes: number, from: Date = new Date()) {
  return new Date(from.getTime() + minutes * 60_000).toISOString()
}

export function daysUntil(date: string) {
  const target = toDate(date).getTime()
  const now = toDate(todayISO()).getTime()
  return Math.round((target - now) / 86_400_000)
}

export function formatDate(date: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return toDate(date).toLocaleDateString('en-US', opts)
}

export function formatDue(date: string) {
  const diff = daysUntil(date)
  if (diff === 0) return 'Due today'
  if (diff === 1) return 'Due tomorrow'
  if (diff === -1) return 'Due yesterday'
  return `Due: ${formatDate(date)}`
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function compareIsoTimestamps(a: string, b: string) {
  const ta = Date.parse(a)
  const tb = Date.parse(b)
  return (Number.isNaN(ta) ? 0 : ta) - (Number.isNaN(tb) ? 0 : tb)
}

export function relativeDay(iso: string) {
  const diff = Math.round((toDate(todayISO()).getTime() - toDate(iso).getTime()) / 86_400_000)
  if (diff <= 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return formatDate(iso)
}

export function goalProgress(milestones: Milestone[], fallback: number) {
  if (!milestones.length) return clamp(Math.round(fallback))
  return clamp(Math.round((milestones.filter((m) => m.done).length / milestones.length) * 100))
}

export function goalStatus(progress: number): GoalStatus {
  if (progress >= 100) return 'completed'
  if (progress <= 0) return 'pending'
  return 'in-progress'
}

export const STATUS_LABEL: Record<GoalStatus, string> = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Done',
}

export function statusLabel(progress: number) {
  const status = goalStatus(progress)
  if (status === 'completed') return 'Done'
  return STATUS_LABEL[status]
}

export function averageProgress(goals: Goal[]) {
  if (!goals.length) return 0
  return Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
}

export function activeGoals(goals: Goal[]) {
  return goals.filter((g) => g.progress < 100)
}

export function xpLevel(xp: number) {
  const perLevel = 500
  const level = Math.floor(xp / perLevel) + 1
  const intoLevel = xp % perLevel
  return { level, intoLevel, perLevel, remaining: perLevel - intoLevel, percent: Math.round((intoLevel / perLevel) * 100) }
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function weekStart(offsetWeeks = 0) {
  const d = new Date()
  const day = d.getDay()
  d.setDate(d.getDate() - day + offsetWeeks * 7)
  return isoDate(d)
}

export function weekLabel(week: string) {
  const start = formatDate(week, { month: 'short', day: 'numeric' })
  const end = formatDate(addDays(6, week), { month: 'short', day: 'numeric' })
  return `${start} – ${end}`
}

export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function nameFromEmail(email: string) {
  const raw = email.split('@')[0] || 'Friend'
  return raw
    .split(/[._-]/)
    .filter(Boolean)
    .map(capitalize)
    .join(' ')
}
