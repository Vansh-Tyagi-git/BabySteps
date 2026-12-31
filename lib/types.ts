export type Owner = 'me' | 'partner' | 'shared'
export const PARTNER_PRONOUNS = ['', 'she/her', 'he/him', 'they/them'] as const
export type PartnerPronouns = (typeof PARTNER_PRONOUNS)[number]
export type GoalStatus = 'pending' | 'in-progress' | 'completed'
export type Priority = 'low' | 'medium' | 'high'
export type Visibility = 'private' | 'shared'
export type GoalCategory =
  | 'education'
  | 'career'
  | 'fitness'
  | 'finance'
  | 'travel'
  | 'personal'
  | 'relationships'
  | 'hobbies'
  | 'custom'

export interface Milestone {
  id: string
  title: string
  done: boolean
}

export interface GoalUpdate {
  id: string
  author: 'me' | 'partner'
  text: string
  at: string
}

export interface Goal {
  id: string
  owner: Owner
  title: string
  description: string
  category: GoalCategory
  deadline: string
  priority: Priority
  visibility: Visibility
  progress: number
  milestones: Milestone[]
  notes: string
  createdAt: string
  updates: GoalUpdate[]
}

export interface SubTask {
  id: string
  title: string
  done: boolean
}

export interface Task {
  id: string
  owner?: 'me' | 'partner'
  title: string
  priority: Priority
  dueDate: string
  category: string
  completed: boolean
  completedAt: string | null
  subtasks: SubTask[]
  recurring: 'none' | 'daily' | 'weekly'
  reminder: string | null
}

export type BetStatus = 'pending' | 'active' | 'completed' | 'declined' | 'negotiating' | 'cancelled'

export interface Bet {
  id: string
  title: string
  description: string
  challenger: 'me' | 'partner'
  target: 'me' | 'partner'
  deadline: string
  reward: string
  proofRequired: boolean
  proofNote: string
  proofSubmitted: boolean
  notes: string
  status: BetStatus
  createdAt: string
  rewardFulfilled: boolean
}

export type CalendarEventType = 'mine' | 'partner' | 'shared' | 'date' | 'task'

export interface CalendarEvent {
  id: string
  title: string
  date: string
  time: string | null
  type: CalendarEventType
  note: string
}

export interface Message {
  id: string
  from: 'me' | 'partner'
  text: string
  at: string
  seen: boolean
  reaction: string | null
  attachment?: { name: string; dataUrl?: string }
}

export type NotificationKind = 'goal' | 'invite' | 'message' | 'deadline' | 'bet' | 'achievement' | 'shared'

export interface AppNotification {
  id: string
  text: string
  kind: NotificationKind
  at: string
  read: boolean
  href: string
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: 'footprints' | 'sparkles' | 'flame' | 'heart' | 'trophy' | 'star' | 'sun' | 'book'
  xp: number
  unlocked: boolean
  unlockedAt: string | null
}

export interface ReviewAnswers {
  accomplished: string
  challenged: string
  proud: string
  improve: string
  support: string
}

export interface Review {
  id: string
  author: 'me' | 'partner'
  week: string
  weekLabel: string
  answers: ReviewAnswers
  shared: boolean
  createdAt: string
  reactions: { emoji: string; by: 'me' | 'partner' }[]
  comments: { id: string; author: 'me' | 'partner'; text: string; at: string }[]
}

export interface DreamJarItem {
  id: string
  text: string
  category: 'date' | 'travel' | 'dream' | 'someday'
  addedBy: 'me' | 'partner'
  at: string
}

export interface FutureLetter {
  id: string
  title: string
  body: string
  to: 'us' | 'partner' | 'myself'
  unlockDate: string
  author: 'me' | 'partner'
  createdAt: string
  opened: boolean
}

export interface PromiseItem {
  id: string
  text: string
  madeBy: 'me' | 'partner'
  at: string
  kept: boolean
}

export interface MemoryItem {
  id: string
  title: string
  note: string
  date: string
  image: string | null
  createdBy: 'me' | 'partner'
}

export interface Encouragement {
  id: string
  text: string
  emoji: string
  at: string
}

export interface Profile {
  name: string
  email: string
  avatar: string
  nickname: string
}

export interface PartnerState {
  status: 'none' | 'pending' | 'connected'
  email: string
  nickname: string
  name: string
  pronouns: PartnerPronouns
  avatar: string
  invitedAt: string | null
}

export interface Settings {
  defaultVisibility: Visibility
  shareGoals: boolean
  shareProgress: boolean
  shareAchievements: boolean
  shareTasks: boolean
  emailNotifications: boolean
  inAppNotifications: boolean
  reminders: boolean
}

export interface AppState {
  version: number
  session: { email: string } | null
  isDemo: boolean
  profile: Profile
  partner: PartnerState
  xp: number
  streak: number
  goals: Goal[]
  tasks: Task[]
  bets: Bet[]
  events: CalendarEvent[]
  messages: Message[]
  notifications: AppNotification[]
  achievements: Achievement[]
  reviews: Review[]
  dreamJar: DreamJarItem[]
  letters: FutureLetter[]
  promises: PromiseItem[]
  memories: MemoryItem[]
  encouragements: Encouragement[]
  settings: Settings
}
