'use client'

import { motion } from 'framer-motion'
import { Lock } from 'lucide-react'
import { ACHIEVEMENT_ICONS } from '@/components/shared/icons'
import { useApp } from '@/lib/store'
import type { Achievement } from '@/lib/types'
import { cn, formatDate } from '@/lib/utils'

export function AchievementCard({ achievement, index = 0 }: { achievement: Achievement; index?: number }) {
  const { celebrate } = useApp()
  const Icon = ACHIEVEMENT_ICONS[achievement.icon]
  const unlocked = achievement.unlocked

  const inner = (
    <>
      {!unlocked && <Lock className="absolute top-3.5 right-3.5 size-4 text-muted-foreground/60" aria-hidden />}
      <span
        className={cn(
          'mx-auto grid size-16 place-items-center rounded-2xl transition-transform',
          unlocked ? 'bg-gradient-to-br from-mine-soft via-her-soft to-lav text-her-deep shadow-[0_14px_28px_-16px_rgba(244,91,154,0.7)]' : 'bg-muted text-muted-foreground/45',
        )}
      >
        <Icon className="size-8" aria-hidden />
      </span>
      <h3 className={cn('mt-3 text-sm font-black', unlocked ? 'text-ink' : 'text-muted-foreground')}>{achievement.title}</h3>
      <p className="mx-auto mt-1 max-w-[15rem] text-xs leading-relaxed text-muted-foreground text-pretty">{achievement.description}</p>
      <p
        className={cn(
          'mt-3 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-extrabold',
          unlocked ? 'bg-us-soft text-us-deep' : 'bg-muted text-muted-foreground',
        )}
      >
        {unlocked ? `Unlocked${achievement.unlockedAt ? ` · ${formatDate(achievement.unlockedAt, { month: 'short', day: 'numeric' })}` : ''}` : `+${achievement.xp} XP to unlock`}
      </p>
    </>
  )

  const motionProps = {
    initial: { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.4, delay: Math.min(index * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] as const },
  }

  if (!unlocked) {
    return (
      <motion.div
        {...motionProps}
        className="relative rounded-3xl border border-dashed border-border bg-white/55 p-5 text-center"
      >
        {inner}
      </motion.div>
    )
  }

  return (
    <motion.button
      {...motionProps}
      type="button"
      onClick={celebrate}
      aria-label={`${achievement.title} — unlocked. Tap to celebrate, worth ${achievement.xp} XP`}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="relative rounded-3xl border border-white bg-gradient-to-b from-white to-her-soft/45 p-5 text-center shadow-[0_18px_44px_-32px_rgba(118,81,165,0.65)] transition-shadow hover:shadow-[0_24px_50px_-30px_rgba(244,91,154,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-her/50"
    >
      {inner}
    </motion.button>
  )
}
