'use client'

import { MotionConfig } from 'framer-motion'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Celebration, ToastViewport, type ToastItem, type ToastTone } from '@/components/shared/Feedback'
import {
  ackMessagesApi,
  addGoalUpdateApi,
  cancelPartnerInviteApi,
  clearToken,
  createBetApi,
  deleteGoalApi,
  deleteTaskApi,
  disconnectPartnerApi,
  fetchPendingMessagesApi,
  fetchSync,
  getSavedToken,
  logoutWithBackend,
  mapPartnerPronouns,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  patchBetApi,
  saveToken,
  sendChatMessageApi,
  sendEncouragementApi,
  sendPartnerInviteApi,
  updateProfileApi,
  updateSettingsApi,
  upsertGoalApi,
  upsertTaskApi,
  type AuthApiResponse,
} from '@/lib/api'
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  DEMO_PARTNER,
  STORAGE_KEY,
  STATE_VERSION,
  createFreshState,
  createSeedState,
} from '@/lib/mock-data'
import type {
  Achievement,
  AppNotification,
  AppState,
  Bet,
  CalendarEvent,
  DreamJarItem,
  FutureLetter,
  Goal,
  GoalCategory,
  GoalUpdate,
  MemoryItem,
  Message,
  Milestone,
  Owner,
  PartnerPronouns,
  Priority,
  Profile,
  PromiseItem,
  ReviewAnswers,
  Settings,
  Task,
  Visibility,
} from '@/lib/types'
import { compareIsoTimestamps, goalProgress, uid, weekLabel, weekStart } from '@/lib/utils'

export interface AuthResult {
  ok: boolean
  error?: string
  redirect?: string
}

export interface GoalDraft {
  owner: Owner
  title: string
  description: string
  category: GoalCategory
  deadline: string
  priority: Priority
  visibility: Visibility
  milestones: Milestone[]
  notes?: string
}

export interface TaskDraft {
  title: string
  priority: Priority
  dueDate: string
  category: string
  recurring: Task['recurring']
  reminder: string
  subtasks: string[]
}

export interface BetDraft {
  title: string
  description: string
  challenger: 'me' | 'partner'
  target: 'me' | 'partner'
  deadline: string
  reward: string
  proofRequired: boolean
  proofNote: string
  notes: string
}

export interface LetterDraft {
  title: string
  body: string
  to: FutureLetter['to']
  unlockDate: string
}

export interface MemoryDraft {
  title: string
  note: string
  date: string
  image: string | null
}

const ACHIEVEMENT_CHECKS: Record<string, (s: AppState) => boolean> = {
  ach_first_step: (s) => s.tasks.some((t) => t.completed),
  ach_dream_chaser: (s) => s.goals.some((goal) => goal.owner !== 'partner'),
  ach_consistency: (s) => s.streak >= 7,
  ach_teamwork: (s) =>
    s.goals.filter((g) => g.owner === 'shared').reduce((n, g) => n + g.updates.filter((u) => u.author === 'me').length, 0) >= 3,
  ach_goal_crusher: (s) => s.goals.filter((g) => g.progress >= 100).length >= 5,
  ach_perfect_week: (s) => s.tasks.filter((t) => t.completed).length >= 8,
  ach_sunrise: (s) =>
    s.tasks.filter((t) => t.completed && t.completedAt && new Date(t.completedAt).getHours() < 9).length >= 3,
  ach_bookworm: (s) => s.goals.filter((g) => g.category === 'hobbies' && g.progress >= 100).length >= 2,
}

function withNotification(s: AppState, n: Omit<AppNotification, 'id' | 'at' | 'read'>): AppState {
  return {
    ...s,
    notifications: [{ id: uid('nt'), at: new Date().toISOString(), read: false, ...n }, ...s.notifications].slice(0, 40),
  }
}

function levelOf(xp: number) {
  return Math.floor(xp / 500) + 1
}

function finalize(next: AppState, prev: AppState) {
  let state = next
  const unlocked: Achievement[] = []
  for (const achievement of state.achievements) {
    if (achievement.unlocked) continue
    if (ACHIEVEMENT_CHECKS[achievement.id]?.(state)) {
      const at = new Date().toISOString()
      unlocked.push({ ...achievement, unlocked: true, unlockedAt: at })
      state = {
        ...state,
        xp: state.xp + achievement.xp,
        achievements: state.achievements.map((a) => (a.id === achievement.id ? { ...a, unlocked: true, unlockedAt: at } : a)),
      }
      state = withNotification(state, {
        text: `You earned the “${achievement.title}” badge (+${achievement.xp} XP)`,
        kind: 'achievement',
        href: '/achievements',
      })
    }
  }
  const leveledUp = levelOf(state.xp) > levelOf(prev.xp)
  return { state, unlocked, leveledUp }
}

interface AppContextValue {
  state: AppState
  hydrated: boolean
  typing: boolean
  isLiveSession: boolean
  partnerOnline: boolean
  pendingUploads: number
  isUploading: boolean
  hasUnsyncedData: boolean
  // auth
  login: (email: string, password: string) => AuthResult
  demoLogin: () => AuthResult
  signup: (name: string, email: string, password: string) => AuthResult
  applyBackendAuth: (res: AuthApiResponse) => AuthResult
  logout: () => void
  deleteAccount: () => void
  resetDemo: () => void
  syncFromBackend: () => Promise<void>
  retryPendingSync: () => Promise<void>
  refreshChat: () => Promise<void>
  onChatOpened: () => void
  onChatClosed: () => void
  // profile + partner
  updateProfile: (patch: Partial<Profile>) => void
  connectPartner: (email: string, nickname: string, pronouns?: PartnerPronouns) => void
  cancelInvite: () => void
  simulateAcceptInvite: () => void
  disconnectPartner: () => void
  updatePartnerNickname: (nickname: string) => void
  updatePartnerPronouns: (pronouns: PartnerPronouns) => void
  updateSettings: (patch: Partial<Settings>) => void
  // goals
  addGoal: (draft: GoalDraft) => Goal
  updateGoal: (id: string, patch: Partial<Goal>) => void
  deleteGoal: (id: string) => void
  toggleMilestone: (goalId: string, milestoneId: string) => void
  addMilestone: (goalId: string, title: string) => void
  removeMilestone: (goalId: string, milestoneId: string) => void
  addGoalUpdate: (goalId: string, text: string, author?: 'me' | 'partner') => void
  setGoalProgress: (goalId: string, progress: number) => void
  // tasks
  addTask: (draft: TaskDraft) => void
  updateTask: (id: string, draft: TaskDraft) => void
  deleteTask: (id: string) => void
  toggleTask: (id: string) => void
  toggleSubtask: (taskId: string, subtaskId: string) => void
  // bets
  addBet: (draft: BetDraft) => void
  betRespond: (id: string, action: 'accept' | 'decline' | 'negotiate') => void
  betSubmitDone: (id: string) => void
  betConfirm: (id: string) => void
  betFulfill: (id: string) => void
  betCancel: (id: string) => void
  betPartnerRespond: (id: string, action: 'accept' | 'decline') => void
  // calendar
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void
  updateEvent: (id: string, event: Omit<CalendarEvent, 'id'>) => void
  deleteEvent: (id: string) => void
  // chat
  sendMessage: (text: string, attachment?: Message['attachment']) => void
  reactToMessage: (id: string, emoji: string) => void
  // notifications
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  // reviews
  saveReview: (answers: ReviewAnswers, shared: boolean) => void
  addReviewComment: (reviewId: string, text: string) => void
  addReviewReaction: (reviewId: string, emoji: string) => void
  // extras
  addDreamJar: (text: string, category: DreamJarItem['category']) => void
  removeDreamJar: (id: string) => void
  addLetter: (draft: LetterDraft) => void
  openLetter: (id: string) => void
  addPromise: (text: string) => void
  togglePromiseKept: (id: string) => void
  addMemory: (draft: MemoryDraft) => void
  removeMemory: (id: string) => void
  sendEncouragement: (text: string, emoji?: string) => void
  // feedback
  toast: (message: string, tone?: ToastTone) => void
  celebrate: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createSeedState())
  const [hydrated, setHydrated] = useState(false)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [burstKey, setBurstKey] = useState(0)
  const [typing, setTyping] = useState(false)
  const [isLiveSession, setIsLiveSession] = useState(false)
  const [partnerOnline, setPartnerOnline] = useState(false)
  const [pendingUploads, setPendingUploads] = useState(0)
  const [hasUnsyncedChanges, setHasUnsyncedChanges] = useState(false)
  const [unsyncedMessageCount, setUnsyncedMessageCount] = useState(0)
  const unsyncedMessageIdsRef = useRef<Set<string>>(new Set())
  const stateRef = useRef(state)
  const chatPollTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const chatOpenRef = useRef(false)
  const toastTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  const isUploading = pendingUploads > 0
  const hasUnsyncedData = pendingUploads > 0 || unsyncedMessageCount > 0 || hasUnsyncedChanges

  const sortMessages = useCallback((list: Message[]) => {
    return [...list].sort((a, b) => {
      const cmp = compareIsoTimestamps(a.at, b.at)
      return cmp !== 0 ? cmp : a.id.localeCompare(b.id)
    })
  }, [])

  const trackUpload = useCallback(async (task: () => Promise<unknown>, markUnsyncedOnError = true) => {
    setPendingUploads((n) => n + 1)
    try {
      await task()
    } catch {
      if (markUnsyncedOnError) {
        setHasUnsyncedChanges(true)
      }
    } finally {
      setPendingUploads((n) => Math.max(0, n - 1))
    }
  }, [])

  const toast = useCallback((message: string, tone: ToastTone = 'default') => {
    const id = uid('toast')
    setToasts((current) => [...current.slice(-2), { id, message, tone }])
    toastTimers.current[id] = setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id))
      delete toastTimers.current[id]
    }, 3400)
  }, [])

  const dismissToast = useCallback((id: string) => {
    clearTimeout(toastTimers.current[id])
    delete toastTimers.current[id]
    setToasts((current) => current.filter((t) => t.id !== id))
  }, [])

  const celebrate = useCallback(() => {
    setBurstKey((k) => k + 1)
  }, [])

  const commit = useCallback(
    (mutator: (draft: AppState) => AppState) => {
      const prev = stateRef.current
      const { state: next, unlocked, leveledUp } = finalize(mutator(prev), prev)
      stateRef.current = next
      setState(next)
      if (!prev.isDemo) {
        return next
      }
      if (unlocked.length) {
        const badge = unlocked[0]
        setTimeout(() => {
          setBurstKey((k) => k + 1)
          toast(`Badge unlocked: ${badge.title} (+${badge.xp} XP)`, 'success')
        }, 60)
      }
      if (leveledUp) setTimeout(() => toast(`Level up! You reached level ${levelOf(next.xp)}.`, 'info'), 220)
      return next
    },
    [toast],
  )

  const refreshChat = useCallback(async () => {
    if (!getSavedToken()) return
    try {
      const pending = await fetchPendingMessagesApi()
      if (typeof pending.partnerOnline === 'boolean') {
        setPartnerOnline(pending.partnerOnline)
      }
      const incoming = pending.messages ?? []
      if (incoming.length === 0) return

      const newlyDeliveredIds: string[] = []
      const prev = stateRef.current
      const byId = new Map<string, Message>()
      for (const m of prev.messages) byId.set(m.id, m)
      let changed = false
      for (const m of incoming) {
        if (unsyncedMessageIdsRef.current.delete(m.id)) {
          setUnsyncedMessageCount(unsyncedMessageIdsRef.current.size)
        }
        const existing = byId.get(m.id)
        if (!existing) {
          byId.set(m.id, m)
          changed = true
          if (m.from === 'partner') newlyDeliveredIds.push(m.id)
        } else if (existing.at !== m.at || (m.seen && !existing.seen) || m.reaction !== existing.reaction) {
          byId.set(m.id, {
            ...existing,
            at: m.at,
            seen: existing.seen || m.seen,
            reaction: m.reaction ?? existing.reaction,
          })
          changed = true
        }
      }
      if (changed) {
        const merged = sortMessages([...byId.values()])
        const next: AppState = { ...prev, messages: merged }
        stateRef.current = next
        setState(next)
      }
      if (newlyDeliveredIds.length > 0) {
        void ackMessagesApi(newlyDeliveredIds).catch(() => {})
      }
    } catch {
      // Offline / temporary failure: keep current messages.
    }
  }, [sortMessages])

  const syncFromBackend = useCallback(async () => {
    if (!getSavedToken()) {
      setIsLiveSession(false)
      return
    }
    try {
      const data = await fetchSync()
      setIsLiveSession(true)
      if (typeof data.partnerOnline === 'boolean') {
        setPartnerOnline(data.partnerOnline)
      }

      const prev = stateRef.current
      const nextPartner = data.partner
        ? {
            status: 'connected' as const,
            email: data.partner.email ?? '',
            nickname: data.partner.nickname ?? data.partner.name ?? '',
            name: data.partner.name ?? data.partner.nickname ?? '',
            pronouns: mapPartnerPronouns(data.partner.pronouns),
            avatar: data.partner.avatar ?? '',
            invitedAt: null,
          }
        : prev.partner.status === 'pending'
          ? prev.partner
          : { status: 'none' as const, email: '', nickname: '', name: '', pronouns: '' as const, avatar: '', invitedAt: null }

      const nextNotifications: AppNotification[] = (data.notifications ?? []).map((n) => ({
        id: n.id,
        text: n.text,
        kind: n.kind,
        at: n.at,
        read: n.read,
        href: n.href ?? n.route ?? '/dashboard',
      }))

      const nextProfile: Profile = data.user
        ? {
            name: data.user.name,
            email: data.user.email,
            nickname: data.user.nickname || data.user.name,
            avatar: data.user.avatar ?? '',
          }
        : prev.profile

      const next: AppState = {
        ...prev,
        isDemo: false,
        session: { email: nextProfile.email },
        profile: nextProfile,
        partner: nextPartner,
        streak: data.user?.streak ?? prev.streak,
        goals: data.goals ?? prev.goals,
        tasks: data.tasks ?? prev.tasks,
        bets: data.bets ?? prev.bets,
        encouragements: data.encouragements ?? prev.encouragements,
        notifications: nextNotifications,
        settings: data.user?.settings ? { ...prev.settings, ...data.user.settings } : prev.settings,
      }
      stateRef.current = next
      setState(next)

      await refreshChat()
      setHasUnsyncedChanges(false)
    } catch {
      // Keep local cache if temporarily offline
    }
  }, [refreshChat])

  const retryPendingSync = useCallback(async () => {
    if (!getSavedToken()) return
    const pendingIds = [...unsyncedMessageIdsRef.current]
    for (const msgId of pendingIds) {
      const msg = stateRef.current.messages.find((m) => m.id === msgId)
      if (!msg) {
        unsyncedMessageIdsRef.current.delete(msgId)
        setUnsyncedMessageCount(unsyncedMessageIdsRef.current.size)
        continue
      }
      await trackUpload(async () => {
        const res = await sendChatMessageApi(msg.id, msg.text)
        unsyncedMessageIdsRef.current.delete(msg.id)
        setUnsyncedMessageCount(unsyncedMessageIdsRef.current.size)
        if (res.message?.at && res.message.at !== msg.at) {
          const prev = stateRef.current
          const next = {
            ...prev,
            messages: sortMessages(prev.messages.map((m) => (m.id === msg.id ? { ...m, at: res.message.at } : m))),
          }
          stateRef.current = next
          setState(next)
        }
      }, false)
    }
    await syncFromBackend()
  }, [sortMessages, syncFromBackend, trackUpload])

  useEffect(() => {
    if (!hasUnsyncedData) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = 'Data is still uploading — leaving now may cause chats or changes to be lost.'
      return event.returnValue
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsyncedData])

  useEffect(() => {
    const hasToken = Boolean(getSavedToken())
    setIsLiveSession(hasToken)
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as AppState
        if (parsed && parsed.version === STATE_VERSION) {
          const seed = createSeedState()
          const merged: AppState = { ...seed, ...parsed, partner: { ...seed.partner, ...parsed.partner } }
          stateRef.current = merged
          setState(merged)
        }
      }
    } catch {
      // Corrupt or unavailable storage: fall back to the demo seed already in state.
    }
    setHydrated(true)
    if (hasToken) {
      void syncFromBackend()
    }
    return () => {
      if (chatPollTimer.current) clearInterval(chatPollTimer.current)
    }
  }, [syncFromBackend])

  useEffect(() => {
    if (!isLiveSession) return
    const onFocus = () => {
      void syncFromBackend()
    }
    window.addEventListener('focus', onFocus)
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void syncFromBackend()
      }
    }, 15000)
    return () => {
      window.removeEventListener('focus', onFocus)
      window.clearInterval(interval)
    }
  }, [isLiveSession, syncFromBackend])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage full or blocked (private mode): the session still works in memory.
    }
  }, [state, hydrated])

  const value = useMemo<AppContextValue>(() => {
    const finishLogin = (next: AppState, redirect: string): AuthResult => {
      const { state: saved } = finalize(next, stateRef.current)
      stateRef.current = saved
      setState(saved)
      return { ok: true, redirect }
    }

    return {
      state,
      hydrated,
      typing,
      isLiveSession,
      partnerOnline,
      pendingUploads,
      isUploading,
      hasUnsyncedData,
      syncFromBackend,
      retryPendingSync,
      refreshChat,
      onChatOpened: () => {
        chatOpenRef.current = true
        if (getSavedToken()) {
          void refreshChat()
          if (chatPollTimer.current) clearInterval(chatPollTimer.current)
          chatPollTimer.current = setInterval(() => {
            if (chatOpenRef.current && getSavedToken()) {
              void refreshChat()
            }
          }, 2500)
        }
      },
      onChatClosed: () => {
        chatOpenRef.current = false
        if (chatPollTimer.current) {
          clearInterval(chatPollTimer.current)
          chatPollTimer.current = null
        }
      },
      login: (rawEmail, password) => {
        const email = rawEmail.trim().toLowerCase()
        if (email === DEMO_EMAIL) {
          if (password !== DEMO_PASSWORD) return { ok: false, error: 'That demo password is not right. Use “babysteps”.' }
          const current = stateRef.current
          const base = current.profile.email.toLowerCase() === DEMO_EMAIL ? current : createSeedState()
          const next: AppState = { ...base, session: { email: DEMO_EMAIL }, isDemo: true }
          return finishLogin(next, next.partner.status === 'connected' ? '/dashboard' : '/connect')
        }
        const current = stateRef.current
        if (current.profile.email.toLowerCase() === email && password.length >= 6) {
          const next: AppState = { ...current, session: { email: current.profile.email } }
          return finishLogin(next, next.partner.status === 'connected' ? '/dashboard' : next.partner.status === 'pending' ? '/connect' : '/connect')
        }
        return { ok: false, error: 'We could not find an account for that email in this demo. Try the demo account or create one.' }
      },
      demoLogin: () => {
        const current = stateRef.current
        const base = current.profile.email.toLowerCase() === DEMO_EMAIL ? current : createSeedState()
        const next: AppState = { ...base, profile: { ...base.profile, email: DEMO_EMAIL }, session: { email: DEMO_EMAIL }, isDemo: true }
        return finishLogin(next, next.partner.status === 'connected' ? '/dashboard' : '/connect')
      },
      signup: (name, rawEmail, _password) => {
        const email = rawEmail.trim().toLowerCase()
        const cleanName = name.trim()
        const profile: Profile = {
          name: cleanName,
          email,
          avatar: '',
          nickname: cleanName.split(' ')[0] || cleanName,
        }
        const fresh = createFreshState(profile)
        return finishLogin(fresh, '/connect')
      },
      applyBackendAuth: (res) => {
        saveToken(res.token)
        setIsLiveSession(true)
        const profile: Profile = {
          name: res.user.name,
          email: res.user.email,
          avatar: res.user.avatar ?? '',
          nickname: res.user.nickname || res.user.name.split(' ')[0] || res.user.name,
        }
        const fresh = createFreshState(profile)
        const partnerConnected = Boolean(res.partner)
        const next: AppState = {
          ...fresh,
          isDemo: false,
          streak: res.user.streak ?? 0,
          partner: partnerConnected
            ? {
                status: 'connected',
                email: res.partner?.email ?? '',
                nickname: res.partner?.nickname ?? res.partner?.name ?? '',
                name: res.partner?.name ?? res.partner?.nickname ?? '',
                pronouns: mapPartnerPronouns(res.partner?.pronouns),
                avatar: res.partner?.avatar ?? '',
                invitedAt: null,
              }
            : fresh.partner,
        }
        const out = finishLogin(next, partnerConnected ? '/dashboard' : '/connect')
        void syncFromBackend()
        return out
      },
      logout: () => {
        if (chatPollTimer.current) {
          clearInterval(chatPollTimer.current)
          chatPollTimer.current = null
        }
        chatOpenRef.current = false
        unsyncedMessageIdsRef.current.clear()
        setUnsyncedMessageCount(0)
        setHasUnsyncedChanges(false)
        setPendingUploads(0)
        setIsLiveSession(false)
        setPartnerOnline(false)
        void logoutWithBackend()
        commit((s) => ({ ...s, session: null }))
        setTyping(false)
      },
      deleteAccount: () => {
        clearToken()
        setIsLiveSession(false)
        setPartnerOnline(false)
        const fresh = createSeedState()
        commit((s) => ({ ...fresh, isDemo: s.isDemo }))
      },
      resetDemo: () => {
        const fresh = createSeedState()
        fresh.session = { email: DEMO_EMAIL }
        commit(() => fresh)
        toast('Demo data restored to its original state.', 'info')
      },
      updateProfile: (patch) => {
        commit((s) => ({ ...s, profile: { ...s.profile, ...patch } }))
        if (getSavedToken()) {
          void trackUpload(() =>
            updateProfileApi({
              name: patch.name,
              nickname: patch.nickname,
              avatar: patch.avatar,
            }),
          )
        }
      },
      connectPartner: (email, nickname, pronouns = '') => {
        commit((s) => ({
          ...s,
          partner: {
            status: 'pending',
            email: email.trim().toLowerCase(),
            nickname: nickname.trim(),
            name: nickname.trim(),
            pronouns,
            avatar: '',
            invitedAt: new Date().toISOString(),
          },
        }))
        if (getSavedToken()) {
          void sendPartnerInviteApi(email, nickname, pronouns).catch(() => {})
        }
      },
      cancelInvite: () => {
        commit((s) => ({
          ...s,
          partner: { status: 'none', email: '', nickname: '', name: '', pronouns: '', avatar: '', invitedAt: null },
        }))
        if (getSavedToken()) {
          void cancelPartnerInviteApi().catch(() => {})
        }
      },
      simulateAcceptInvite: () => {
        commit((s) => {
          if (s.partner.status !== 'pending') return s
          const seededPartnerGoals = createSeedState().goals.filter((g) => g.owner === 'partner' && g.visibility === 'shared')
          const existing = s.goals.some((g) => g.owner === 'partner')
          const acceptedAt = new Date().toISOString()
          return withNotification(
            {
              ...s,
              partner: {
                ...DEMO_PARTNER,
                email: s.partner.email || DEMO_PARTNER.email,
                nickname: s.partner.nickname || DEMO_PARTNER.nickname,
                name: s.partner.nickname || DEMO_PARTNER.name,
                pronouns: s.partner.pronouns ?? DEMO_PARTNER.pronouns,
                invitedAt: s.partner.invitedAt,
              },
              isDemo: true,
              goals: existing ? s.goals : [...s.goals, ...seededPartnerGoals],
              messages: s.messages.length
                ? s.messages
                : [
                    {
                      id: uid('msg'),
                      from: 'partner',
                      text: 'I got your invitation! Of course I said yes. Let us grow together.',
                      at: acceptedAt,
                      seen: false,
                      reaction: null,
                    },
                  ],
            },
            { text: 'Demo: Shona accepted your partner invitation', kind: 'invite', href: '/partner' },
          )
        })
        toast('Demo state: partner invitation accepted.', 'success')
      },
      disconnectPartner: () => {
        setPartnerOnline(false)
        commit((s) => ({
          ...s,
          partner: { status: 'none', email: '', nickname: '', name: '', pronouns: '', avatar: '', invitedAt: null },
        }))
        setTyping(false)
        if (getSavedToken()) {
          void disconnectPartnerApi().catch(() => {})
        }
      },
      updatePartnerNickname: (nickname) => {
        commit((s) => ({
          ...s,
          partner: { ...s.partner, nickname: nickname.trim() || s.partner.nickname, name: nickname.trim() || s.partner.name },
        }))
      },
      updatePartnerPronouns: (pronouns) => {
        commit((s) => ({ ...s, partner: { ...s.partner, pronouns } }))
      },
      updateSettings: (patch) => {
        const next = commit((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
        if (getSavedToken()) {
          void trackUpload(() => updateSettingsApi(next.settings))
        }
      },

      addGoal: (draft) => {
        const now = new Date().toISOString().slice(0, 10)
        const goal: Goal = {
          id: uid('goal'),
          owner: draft.owner,
          title: draft.title.trim(),
          description: draft.description.trim(),
          category: draft.category,
          deadline: draft.deadline,
          priority: draft.priority,
          visibility: draft.visibility,
          progress: goalProgress(draft.milestones, 0),
          milestones: draft.milestones,
          notes: draft.notes ?? '',
          createdAt: now,
          updates: [],
        }
        commit((s) => ({ ...s, goals: [goal, ...s.goals] }))
        if (getSavedToken() && goal.owner !== 'partner') {
          void trackUpload(() => upsertGoalApi(goal))
        }
        toast(draft.owner === 'shared' ? 'Shared goal created for both of you.' : 'Dream saved — one step closer.', 'success')
        return goal
      },
      updateGoal: (id, patch) => {
        const next = commit((s) => {
          const goals = s.goals.map((g) => {
            if (g.id !== id) return g
            const merged = { ...g, ...patch }
            const progress = goalProgress(merged.milestones, patch.progress ?? g.progress)
            return { ...merged, progress }
          })
          const updated = goals.find((g) => g.id === id)
          const before = s.goals.find((g) => g.id === id)
          let draft = { ...s, goals }
          if (updated && before && updated.progress >= 100 && before.progress < 100) {
            draft = { ...draft, xp: draft.xp + 80 }
            setTimeout(() => {
              celebrate()
              toast('Dream completed! What a milestone.', 'success')
            }, 80)
          }
          return draft
        })
        const updated = next.goals.find((g) => g.id === id)
        if (getSavedToken() && updated && updated.owner !== 'partner') {
          void trackUpload(() => upsertGoalApi(updated))
        }
      },
      deleteGoal: (id) => {
        commit((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }))
        if (getSavedToken()) {
          void trackUpload(() => deleteGoalApi(id))
        }
        toast('Goal removed.', 'info')
      },
      toggleMilestone: (goalId, milestoneId) => {
        let completedNow = false
        let checkedNow = false
        const next = commit((s) => {
          const goals = s.goals.map((g) => {
            if (g.id !== goalId) return g
            const milestones = g.milestones.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m))
            const toggled = milestones.find((m) => m.id === milestoneId)
            checkedNow = Boolean(toggled?.done)
            const progress = goalProgress(milestones, g.progress)
            completedNow = progress >= 100 && g.progress < 100
            return { ...g, milestones, progress }
          })
          const xpGain = checkedNow ? 10 : 0
          const bonus = completedNow ? 80 : 0
          return { ...s, goals, xp: s.xp + xpGain + bonus }
        })
        const updated = next.goals.find((g) => g.id === goalId)
        if (getSavedToken() && updated && updated.owner !== 'partner') {
          void trackUpload(() => upsertGoalApi(updated))
        }
        if (checkedNow) toast(completedNow ? 'Goal complete!' : 'Milestone checked.', 'success')
        if (completedNow) celebrate()
      },
      addMilestone: (goalId, title) => {
        const clean = title.trim()
        if (!clean) return
        const next = commit((s) => ({
          ...s,
          goals: s.goals.map((g) =>
            g.id === goalId
              ? { ...g, milestones: [...g.milestones, { id: uid('ms'), title: clean, done: false }], progress: goalProgress([...g.milestones, { id: uid('ms'), title: clean, done: false }], g.progress) }
              : g,
          ),
        }))
        const updated = next.goals.find((g) => g.id === goalId)
        if (getSavedToken() && updated && updated.owner !== 'partner') {
          void trackUpload(() => upsertGoalApi(updated))
        }
      },
      removeMilestone: (goalId, milestoneId) => {
        const next = commit((s) => ({
          ...s,
          goals: s.goals.map((g) => {
            if (g.id !== goalId) return g
            const milestones = g.milestones.filter((m) => m.id !== milestoneId)
            return { ...g, milestones, progress: goalProgress(milestones, g.progress) }
          }),
        }))
        const updated = next.goals.find((g) => g.id === goalId)
        if (getSavedToken() && updated && updated.owner !== 'partner') {
          void trackUpload(() => upsertGoalApi(updated))
        }
      },
      addGoalUpdate: (goalId, text, author = 'me') => {
        const clean = text.trim()
        if (!clean) return
        const update: GoalUpdate = { id: uid('gu'), author, text: clean, at: new Date().toISOString() }
        commit((s) => ({
          ...s,
          goals: s.goals.map((g) => (g.id === goalId ? { ...g, updates: [update, ...g.updates] } : g)),
        }))
        if (getSavedToken()) {
          void trackUpload(() => addGoalUpdateApi(goalId, update.id, clean))
        }
        if (author === 'me') toast('Update shared.', 'success')
      },
      setGoalProgress: (goalId, progress) => {
        const next = commit((s) => ({
          ...s,
          goals: s.goals.map((g) => (g.id === goalId ? { ...g, progress: Math.max(0, Math.min(100, Math.round(progress))) } : g)),
        }))
        const updated = next.goals.find((g) => g.id === goalId)
        if (getSavedToken() && updated && updated.owner !== 'partner') {
          void trackUpload(() => upsertGoalApi(updated))
        }
      },

      addTask: (draft) => {
        const task: Task = {
          id: uid('task'),
          title: draft.title.trim(),
          priority: draft.priority,
          dueDate: draft.dueDate,
          category: draft.category.trim() || 'Personal',
          completed: false,
          completedAt: null,
          subtasks: draft.subtasks.map((title) => ({ id: uid('st'), title, done: false })),
          recurring: draft.recurring,
          reminder: draft.reminder || null,
        }
        commit((s) => ({ ...s, tasks: [task, ...s.tasks] }))
        if (getSavedToken()) {
          void trackUpload(() => upsertTaskApi(task))
        }
        toast('Task added.', 'success')
      },
      updateTask: (id, draft) => {
        const next = commit((s) => ({
          ...s,
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  title: draft.title.trim(),
                  priority: draft.priority,
                  dueDate: draft.dueDate,
                  category: draft.category.trim() || 'Personal',
                  recurring: draft.recurring,
                  reminder: draft.reminder || null,
                  subtasks: draft.subtasks.map((title, index) => ({ id: t.subtasks[index]?.id ?? uid('st'), title, done: t.subtasks[index]?.title === title ? (t.subtasks[index]?.done ?? false) : false })),
                }
              : t,
          ),
        }))
        const updated = next.tasks.find((t) => t.id === id)
        if (getSavedToken() && updated) {
          void trackUpload(() => upsertTaskApi(updated))
        }
        toast('Task updated.', 'success')
      },
      deleteTask: (id) => {
        commit((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }))
        if (getSavedToken()) {
          void trackUpload(() => deleteTaskApi(id))
        }
        toast('Task removed.', 'info')
      },
      toggleTask: (id) => {
        let completedNow = false
        let spawned: Task | null = null
        const next = commit((s) => {
          const target = s.tasks.find((t) => t.id === id)
          if (!target) return s
          completedNow = !target.completed
          if (completedNow && target.recurring !== 'none') {
            const days = target.recurring === 'daily' ? 1 : 7
            const nextDate = new Date()
            nextDate.setDate(nextDate.getDate() + days)
            spawned = {
              ...target,
              id: uid('task'),
              completed: false,
              completedAt: null,
              dueDate: nextDate.toISOString().slice(0, 10),
              subtasks: target.subtasks.map((st) => ({ ...st, id: uid('st'), done: false })),
            }
          }
          const tasks = s.tasks
            .map((t) =>
              t.id === id
                ? {
                    ...t,
                    completed: completedNow,
                    completedAt: completedNow ? new Date().toISOString() : null,
                    subtasks: completedNow ? t.subtasks.map((st) => ({ ...st, done: true })) : t.subtasks,
                  }
                : t,
            )
            .concat(spawned ? [spawned] : [])
          return { ...s, tasks, xp: s.xp + (completedNow ? 15 : 0) }
        })
        if (getSavedToken()) {
          const updated = next.tasks.find((t) => t.id === id)
          if (updated) void trackUpload(() => upsertTaskApi(updated))
          if (spawned) void trackUpload(() => upsertTaskApi(spawned!))
        }
        if (completedNow) toast('Task done!', 'success')
      },
      toggleSubtask: (taskId, subtaskId) => {
        const next = commit((s) => ({
          ...s,
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? { ...t, subtasks: t.subtasks.map((st) => (st.id === subtaskId ? { ...st, done: !st.done } : st)) }
              : t,
          ),
        }))
        const updated = next.tasks.find((t) => t.id === taskId)
        if (getSavedToken() && updated) {
          void trackUpload(() => upsertTaskApi(updated))
        }
      },

      addBet: (draft) => {
        const bet: Bet = {
          id: uid('bet'),
          title: draft.title.trim(),
          description: draft.description.trim(),
          challenger: draft.challenger,
          target: draft.target,
          deadline: draft.deadline,
          reward: draft.reward.trim(),
          proofRequired: draft.proofRequired,
          proofNote: draft.proofNote.trim(),
          proofSubmitted: false,
          notes: draft.notes.trim(),
          status: draft.challenger === draft.target ? 'active' : 'pending',
          createdAt: new Date().toISOString().slice(0, 10),
          rewardFulfilled: false,
        }
        commit((s) =>
          withNotification(
            { ...s, bets: [bet, ...s.bets] },
            {
              text: draft.target === 'me' ? `New challenge: “${bet.title}”` : `Invitation sent: “${bet.title}” is waiting for ${s.partner.nickname || 'your partner'}`,
              kind: 'bet',
              href: '/bet-arena',
            },
          ),
        )
        if (getSavedToken()) {
          void trackUpload(() => createBetApi(bet))
        }
        toast(draft.target === 'me' ? 'Challenge created — it is all yours.' : 'Challenge sent to your partner.', 'success')
      },
      betRespond: (id, action) => {
        const nextStatus = action === 'accept' ? 'active' : action === 'decline' ? 'declined' : 'negotiating'
        commit((s) =>
          withNotification(
            {
              ...s,
              bets: s.bets.map((b) =>
                b.id === id
                  ? b.status !== 'pending'
                    ? b
                    : { ...b, status: nextStatus }
                  : b,
              ),
            },
            {
              text:
                action === 'accept'
                  ? 'You accepted the challenge. Game on!'
                  : action === 'decline'
                    ? 'Challenge declined — no hard feelings.'
                    : 'You asked to negotiate the terms.',
              kind: 'bet',
              href: '/bet-arena',
            },
          ),
        )
        if (getSavedToken()) {
          void trackUpload(() => patchBetApi(id, { status: nextStatus }))
        }
        toast(action === 'accept' ? 'Challenge accepted. Let’s go!' : action === 'decline' ? 'Challenge declined kindly.' : 'Negotiation requested.', action === 'accept' ? 'success' : 'info')
        if (action === 'accept') celebrate()
      },
      betSubmitDone: (id) => {
        let finished = false
        commit((s) => {
          const bet = s.bets.find((b) => b.id === id)
          if (!bet) return s
          finished = !bet.proofRequired
          return {
            ...s,
            xp: s.xp + (finished ? 100 : 0),
            bets: s.bets.map((b) =>
              b.id === id ? { ...b, proofSubmitted: true, status: b.proofRequired ? b.status : 'completed' } : b,
            ),
          }
        })
        if (getSavedToken()) {
          void trackUpload(() => patchBetApi(id, finished ? { proofSubmitted: true, status: 'completed' } : { proofSubmitted: true }))
        }
        if (finished) {
          celebrate()
          toast('Challenge complete!', 'success')
        } else {
          toast('Proof submitted for your partner to confirm.', 'success')
        }
      },
      betConfirm: (id) => {
        commit((s) => ({
          ...s,
          xp: s.xp + 100,
          bets: s.bets.map((b) => (b.id === id ? { ...b, status: 'completed' } : b)),
        }))
        if (getSavedToken()) {
          void trackUpload(() => patchBetApi(id, { status: 'completed' }))
        }
        celebrate()
        toast('Completion confirmed. Challenge won!', 'success')
      },
      betFulfill: (id) => {
        commit((s) => ({ ...s, bets: s.bets.map((b) => (b.id === id ? { ...b, rewardFulfilled: true } : b)) }))
        if (getSavedToken()) {
          void trackUpload(() => patchBetApi(id, { rewardFulfilled: true }))
        }
        celebrate()
        toast('Reward marked as fulfilled. Everybody wins.', 'success')
      },
      betCancel: (id) => {
        commit((s) => ({ ...s, bets: s.bets.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)) }))
        if (getSavedToken()) {
          void trackUpload(() => patchBetApi(id, { status: 'cancelled' }))
        }
        toast('Challenge cancelled respectfully.', 'info')
      },
      betPartnerRespond: (id, action) => {
        commit((s) => {
          const bet = s.bets.find((b) => b.id === id)
          if (!bet) return s
          const partnerName = s.partner.nickname || 'Your partner'
          const next: AppState = {
            ...s,
            bets: s.bets.map((b) => (b.id === id ? { ...b, status: action === 'accept' ? 'active' : 'declined' } : b)),
          }
          return withNotification(next, {
            text: action === 'accept' ? `${partnerName} accepted “${bet.title}”` : `${partnerName} declined “${bet.title}”`,
            kind: 'bet',
            href: '/bet-arena',
          })
        })
        toast(`Demo: partner ${action === 'accept' ? 'accepted' : 'declined'} the challenge.`, 'info')
      },

      addEvent: (event) => {
        commit((s) => ({ ...s, events: [...s.events, { ...event, id: uid('ev') }] }))
        toast('Added to your shared calendar.', 'success')
      },
      updateEvent: (id, event) => {
        commit((s) => ({ ...s, events: s.events.map((e) => (e.id === id ? { ...event, id } : e)) }))
        toast('Event updated.', 'success')
      },
      deleteEvent: (id) => {
        commit((s) => ({ ...s, events: s.events.filter((e) => e.id !== id) }))
        toast('Event removed.', 'info')
      },

      sendMessage: (text, attachment) => {
        const clean = text.trim()
        if (!clean && !attachment) return
        const id = uid('msg')
        const message: Message = {
          id,
          from: 'me',
          text: clean,
          at: new Date().toISOString(),
          seen: false,
          reaction: null,
          attachment,
        }
        commit((s) => ({ ...s, messages: sortMessages([...s.messages, message]) }))
        if (getSavedToken() && clean) {
          unsyncedMessageIdsRef.current.add(id)
          setUnsyncedMessageCount(unsyncedMessageIdsRef.current.size)
          setPendingUploads((n) => n + 1)
          void sendChatMessageApi(id, clean)
            .then((res) => {
              unsyncedMessageIdsRef.current.delete(id)
              setUnsyncedMessageCount(unsyncedMessageIdsRef.current.size)
              if (typeof res.partnerOnline === 'boolean') {
                setPartnerOnline(res.partnerOnline)
              }
              if (res.message?.at) {
                commit((s) => ({
                  ...s,
                  messages: sortMessages(
                    s.messages.map((m) => (m.id === id ? { ...m, at: res.message.at } : m)),
                  ),
                }))
              }
            })
            .catch(() => {
              toast('Could not deliver message. Stay on the page and retry.', 'warn')
            })
            .finally(() => {
              setPendingUploads((n) => Math.max(0, n - 1))
            })
        }
      },
      reactToMessage: (id, emoji) => {
        commit((s) => ({
          ...s,
          messages: s.messages.map((m) => (m.id === id ? { ...m, reaction: m.reaction === emoji ? null : emoji } : m)),
        }))
      },

      markNotificationRead: (id) => {
        commit((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }))
        if (getSavedToken()) {
          void trackUpload(() => markNotificationReadApi(id), false)
        }
      },
      markAllNotificationsRead: () => {
        commit((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }))
        if (getSavedToken()) {
          void trackUpload(() => markAllNotificationsReadApi(), false)
        }
        toast('All caught up.', 'info')
      },

      saveReview: (answers, shared) => {
        const week = weekStart(0)
        commit((s) => {
          const existing = s.reviews.find((r) => r.author === 'me' && r.week === week)
          if (existing) {
            return {
              ...s,
              reviews: s.reviews.map((r) =>
                r.id === existing.id ? { ...r, answers, shared, createdAt: new Date().toISOString().slice(0, 10) } : r,
              ),
            }
          }
          return {
            ...s,
            xp: s.xp + 30,
            reviews: [
              ...s.reviews,
              {
                id: uid('rev'),
                author: 'me',
                week,
                weekLabel: weekLabel(week),
                answers,
                shared,
                createdAt: new Date().toISOString().slice(0, 10),
                reactions: [],
                comments: [],
              },
            ],
          }
        })
        toast(shared ? 'Review saved and shared with your partner. +30 XP' : 'Review saved privately. +30 XP', 'success')
      },
      addReviewComment: (reviewId, text) => {
        const clean = text.trim()
        if (!clean) return
        commit((s) => ({
          ...s,
          reviews: s.reviews.map((r) =>
            r.id === reviewId
              ? { ...r, comments: [...r.comments, { id: uid('rc'), author: 'me', text: clean, at: new Date().toISOString().slice(0, 10) }] }
              : r,
          ),
        }))
        toast('Supportive note added.', 'success')
      },
      addReviewReaction: (reviewId, emoji) => {
        commit((s) => ({
          ...s,
          reviews: s.reviews.map((r) => {
            if (r.id !== reviewId) return r
            const mine = r.reactions.find((x) => x.by === 'me' && x.emoji === emoji)
            return {
              ...r,
              reactions: mine ? r.reactions.filter((x) => !(x.by === 'me' && x.emoji === emoji)) : [...r.reactions, { emoji, by: 'me' as const }],
            }
          }),
        }))
      },

      addDreamJar: (text, category) => {
        const clean = text.trim()
        if (!clean) return
        commit((s) => ({
          ...s,
          dreamJar: [{ id: uid('dj'), text: clean, category, addedBy: 'me', at: new Date().toISOString().slice(0, 10) }, ...s.dreamJar],
        }))
        toast('Dropped into the Dream Jar.', 'success')
      },
      removeDreamJar: (id) => {
        commit((s) => ({ ...s, dreamJar: s.dreamJar.filter((d) => d.id !== id) }))
      },
      addLetter: (draft) => {
        commit((s) => ({
          ...s,
          letters: [
            {
              id: uid('lt'),
              title: draft.title.trim(),
              body: draft.body.trim(),
              to: draft.to,
              unlockDate: draft.unlockDate,
              author: 'me',
              createdAt: new Date().toISOString().slice(0, 10),
              opened: false,
            },
            ...s.letters,
          ],
        }))
        toast('Letter sealed and dated. It will unlock on the day you chose.', 'success')
      },
      openLetter: (id) => {
        commit((s) => ({ ...s, letters: s.letters.map((l) => (l.id === id ? { ...l, opened: true } : l)) }))
      },
      addPromise: (text) => {
        const clean = text.trim()
        if (!clean) return
        commit((s) => ({
          ...s,
          promises: [{ id: uid('pr'), text: clean, madeBy: 'me', at: new Date().toISOString().slice(0, 10), kept: false }, ...s.promises],
        }))
        toast('Promise added to the wall.', 'success')
      },
      togglePromiseKept: (id) => {
        commit((s) => ({ ...s, promises: s.promises.map((p) => (p.id === id ? { ...p, kept: !p.kept } : p)) }))
      },
      addMemory: (draft) => {
        commit((s) => ({
          ...s,
          memories: [
            { id: uid('mem'), title: draft.title.trim(), note: draft.note.trim(), date: draft.date, image: draft.image, createdBy: 'me' },
            ...s.memories,
          ],
        }))
        toast('Memory saved to Memory Lane.', 'success')
      },
      removeMemory: (id) => {
        commit((s) => ({ ...s, memories: s.memories.filter((m) => m.id !== id) }))
      },
      sendEncouragement: (text, emoji = '❤️') => {
        const clean = text.trim()
        if (!clean) return
        commit((s) => ({
          ...s,
          xp: s.xp + 5,
          encouragements: [{ id: uid('enc'), text: clean, emoji, at: new Date().toISOString() }, ...s.encouragements].slice(0, 30),
        }))
        if (getSavedToken()) {
          void trackUpload(() => sendEncouragementApi(clean, emoji))
        }
        toast('Cheer sent!', 'success')
      },

      toast,
      celebrate,
    }
  }, [
    state,
    hydrated,
    typing,
    isLiveSession,
    partnerOnline,
    pendingUploads,
    isUploading,
    hasUnsyncedData,
    syncFromBackend,
    retryPendingSync,
    refreshChat,
    sortMessages,
    trackUpload,
    commit,
    toast,
    celebrate,
  ])

  return (
    <AppContext.Provider value={value}>
      <MotionConfig reducedMotion="user">
        {children}
        {hasUnsyncedData && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-4 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-3 rounded-full border border-white bg-ink px-4 py-2.5 text-xs font-extrabold text-white shadow-xl"
          >
            {isUploading ? (
              <>
                <span className="size-3.5 animate-spin rounded-full border-2 border-white/30 border-t-her" aria-hidden />
                <span>Data is uploading — do not leave yet</span>
              </>
            ) : (
              <>
                <span>Unsaved changes — data may be lost</span>
                <button
                  type="button"
                  onClick={() => void retryPendingSync()}
                  className="rounded-full bg-her px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-her/90"
                >
                  Retry
                </button>
              </>
            )}
          </div>
        )}
        <ToastViewport toasts={toasts} onDismiss={dismissToast} />
        <Celebration burstKey={burstKey} />
      </MotionConfig>
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
