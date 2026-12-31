import type {
  AppNotification,
  Bet,
  Encouragement,
  Goal,
  Message,
  PartnerPronouns,
  Settings,
  Task,
} from '@/lib/types'

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'https://babysteps-5n4i.onrender.com').replace(/\/$/, '')
const TOKEN_KEY = 'babysteps:web:token'

export interface BackendUser {
  id: string
  email: string
  name: string
  nickname: string
  pronouns?: string
  avatar?: string
  streak?: number
  settings?: Partial<Settings>
}

export interface BackendPartner {
  id?: string
  email?: string
  name?: string
  nickname?: string
  pronouns?: string
  avatar?: string
}

export interface AuthApiResponse {
  token: string
  expiresAt?: string
  user: BackendUser
  partner: BackendPartner | null
  roomId: string | null
}

export interface SyncApiResponse {
  user?: BackendUser
  partner?: BackendPartner | null
  roomId?: string | null
  partnerOnline?: boolean
  goals?: Goal[]
  tasks?: Task[]
  bets?: Bet[]
  encouragements?: Encouragement[]
  notifications?: {
    id: string
    text: string
    kind: AppNotification['kind']
    route?: string
    href?: string
    read: boolean
    at: string
  }[]
}

export interface ChatPendingResponse {
  roomId: string | null
  partnerOnline?: boolean
  messages: Message[]
}

export function getSavedToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function saveToken(token: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(TOKEN_KEY, token)
  } catch {}
}

export function clearToken() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(TOKEN_KEY)
  } catch {}
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getSavedToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    })
  } catch {
    throw new Error('Could not reach the server. Please check your internet connection.')
  }

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  }
  return data as T
}

export function mapPartnerPronouns(raw?: string): PartnerPronouns {
  if (raw === 'sheHer' || raw === 'she/her') return 'she/her'
  if (raw === 'heHim' || raw === 'he/him') return 'he/him'
  if (raw === 'theyThem' || raw === 'they/them') return 'they/them'
  return ''
}

function toBackendPronouns(p?: PartnerPronouns): 'none' | 'sheHer' | 'heHim' | 'theyThem' {
  if (p === 'she/her') return 'sheHer'
  if (p === 'he/him') return 'heHim'
  if (p === 'they/them') return 'theyThem'
  return 'none'
}

// ── Auth ────────────────────────────────────────────────────

export function loginWithBackend(email: string, password: string) {
  return request<AuthApiResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      deviceLabel: 'Web App',
    }),
  })
}

export function signupWithBackend(name: string, email: string, password: string) {
  return request<AuthApiResponse>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      deviceLabel: 'Web App',
    }),
  })
}

export async function logoutWithBackend() {
  if (!getSavedToken()) return
  try {
    await request('/api/auth/logout', { method: 'POST' })
  } catch {
    // Still clear local session if offline
  } finally {
    clearToken()
  }
}

// ── Sync & Data ─────────────────────────────────────────────

export function fetchSync() {
  return request<SyncApiResponse>('/api/sync')
}

export function updateProfileApi(patch: { name?: string; nickname?: string; avatar?: string }) {
  return request('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
}

export function updateSettingsApi(settings: Partial<Settings>) {
  return request('/api/settings', {
    method: 'PATCH',
    body: JSON.stringify(settings),
  })
}

export function upsertGoalApi(goal: Goal) {
  return request('/api/goals', {
    method: 'POST',
    body: JSON.stringify(goal),
  })
}

export function deleteGoalApi(id: string) {
  return request(`/api/goals/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function addGoalUpdateApi(goalId: string, id: string, text: string) {
  return request(`/api/goals/${encodeURIComponent(goalId)}/updates`, {
    method: 'POST',
    body: JSON.stringify({ id, text }),
  })
}

export function upsertTaskApi(task: Task) {
  return request('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(task),
  })
}

export function deleteTaskApi(id: string) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function createBetApi(bet: Bet) {
  return request('/api/bets', {
    method: 'POST',
    body: JSON.stringify(bet),
  })
}

export function patchBetApi(id: string, patch: Record<string, unknown>) {
  return request(`/api/bets/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
}

export function sendEncouragementApi(text: string, emoji: string) {
  return request('/api/encouragements', {
    method: 'POST',
    body: JSON.stringify({ text, emoji }),
  })
}

export function markNotificationReadApi(id: string) {
  return request(`/api/notifications/${encodeURIComponent(id)}/read`, {
    method: 'POST',
  })
}

export function markAllNotificationsReadApi() {
  return request('/api/notifications/read-all', {
    method: 'POST',
  })
}

// ── Partner ─────────────────────────────────────────────────

export function sendPartnerInviteApi(email: string, nickname: string, pronouns?: PartnerPronouns) {
  return request('/api/partner/invite', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      nickname: nickname.trim(),
      pronouns: toBackendPronouns(pronouns),
    }),
  })
}

export function cancelPartnerInviteApi() {
  return request('/api/partner/invite', { method: 'DELETE' })
}

export function disconnectPartnerApi() {
  return request('/api/partner', { method: 'DELETE' })
}

// ── Chat (Real Supabase Relay + Socket.IO Broadcast) ────────

export function fetchPendingMessagesApi() {
  return request<ChatPendingResponse>('/api/chat/pending')
}

export function sendChatMessageApi(id: string, text: string) {
  return request<{ ok: boolean; message: Message; partnerOnline?: boolean }>('/api/chat/send', {
    method: 'POST',
    body: JSON.stringify({ id, text }),
  })
}

export function ackMessagesApi(messageIds: string[]) {
  if (messageIds.length === 0) return Promise.resolve({ ok: true })
  return request('/api/chat/ack', {
    method: 'POST',
    body: JSON.stringify({ messageIds }),
  })
}
