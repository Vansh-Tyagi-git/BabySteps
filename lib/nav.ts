import {
  CalendarDays,
  Gift,
  HeartHandshake,
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  NotebookPen,
  Settings,
  Sparkles,
  Swords,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  badge?: 'new'
  badgeKey?: 'chat'
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dreams', label: 'My Dreams', icon: Sparkles },
  { href: '/tasks', label: 'My Tasks', icon: ListChecks },
  { href: '/partner', label: "Partner's Space", icon: HeartHandshake },
  { href: '/our-dreams', label: 'Our Dreams', icon: Users },
  { href: '/bet-arena', label: 'Bet Arena', icon: Swords, badge: 'new' },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/chat', label: 'Chat', icon: MessageCircle, badgeKey: 'chat' },
  { href: '/achievements', label: 'Achievements', icon: Trophy },
  { href: '/reviews', label: 'Reviews', icon: NotebookPen },
  { href: '/little-things', label: 'Little Things', icon: Gift },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
