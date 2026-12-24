import {
  BookOpen,
  Briefcase,
  Brush,
  Dumbbell,
  Flame,
  Footprints,
  GraduationCap,
  Heart,
  Palette,
  PiggyBank,
  Plane,
  Sparkles,
  Star,
  Sun,
  Target,
  Trophy,
  Users,
} from 'lucide-react'
import type { Achievement, GoalCategory } from '@/lib/types'

export const CATEGORY_META: Record<GoalCategory, { label: string; Icon: typeof Target; tint: string }> = {
  education: { label: 'Education', Icon: GraduationCap, tint: 'bg-lav-soft text-purple' },
  career: { label: 'Career', Icon: Briefcase, tint: 'bg-[#e8f0ff] text-[#3d5fa8]' },
  fitness: { label: 'Fitness', Icon: Dumbbell, tint: 'bg-us-soft text-us-deep' },
  finance: { label: 'Finance', Icon: PiggyBank, tint: 'bg-mine-soft text-mine-deep' },
  travel: { label: 'Travel', Icon: Plane, tint: 'bg-[#e3f4fb] text-[#26718f]' },
  personal: { label: 'Personal growth', Icon: Sparkles, tint: 'bg-her-soft text-her-deep' },
  relationships: { label: 'Relationships', Icon: Heart, tint: 'bg-her-soft text-her-deep' },
  hobbies: { label: 'Hobbies', Icon: Palette, tint: 'bg-[#f4ecdd] text-[#8a5a1d]' },
  custom: { label: 'Custom', Icon: Target, tint: 'bg-lav-soft text-purple' },
}

export const ACHIEVEMENT_ICONS: Record<Achievement['icon'], typeof Trophy> = {
  footprints: Footprints,
  sparkles: Sparkles,
  flame: Flame,
  heart: Heart,
  trophy: Trophy,
  star: Star,
  sun: Sun,
  book: BookOpen,
}

export const goalOwnerAccent = {
  partner: { text: 'text-her-deep', soft: 'bg-her-soft', bar: 'bg-her', ring: 'ring-her/30' },
  shared: { text: 'text-us-deep', soft: 'bg-us-soft', bar: 'bg-us-bar', ring: 'ring-us-bar/40' },
  me: { text: 'text-mine-deep', soft: 'bg-mine-soft', bar: 'bg-mine', ring: 'ring-mine/40' },
} as const

export const BRAND_HEART = Heart
export const USERS_ICON = Users
export const BRUSH_ICON = Brush
