'use client'

import { Flame, HeartHandshake, Sparkles, Star, Trophy, Zap } from 'lucide-react'
import { useMemo } from 'react'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { AchievementCard } from '@/components/achievements/AchievementCard'
import { PageHeader } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import { cn, isoDate, todayISO, xpLevel } from '@/lib/utils'

const XP_RULES = [
  { label: 'Complete a task', xp: '+15' },
  { label: 'Check off a milestone', xp: '+10' },
  { label: 'Finish a goal', xp: '+80' },
  { label: 'Win a friendly bet', xp: '+100' },
  { label: 'Save a weekly review', xp: '+30' },
  { label: 'Support your partner', xp: '+5' },
]

export default function AchievementsPage() {
  const { state } = useApp()
  const level = xpLevel(state.xp)
  const unlocked = state.achievements.filter((achievement) => achievement.unlocked)
  const locked = state.achievements.filter((achievement) => !achievement.unlocked)

  const weeklyXp = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - index))
      return isoDate(date)
    })
    return days.map((iso) => {
      let xp = 0
      for (const task of state.tasks) {
        if (task.completedAt && isoDate(task.completedAt) === iso) xp += 15
      }
      for (const achievement of state.achievements) {
        if (achievement.unlocked && achievement.unlockedAt && isoDate(achievement.unlockedAt) === iso) xp += achievement.xp
      }
      const label = new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' })
      return { day: iso === todayISO() ? 'Today' : label, xp, isToday: iso === todayISO() }
    })
  }, [state.tasks, state.achievements])

  const weekTasks = state.tasks.filter(
    (task) => task.completed && task.completedAt && new Date(task.completedAt).getTime() >= Date.now() - 7 * 86_400_000,
  )
  const weekXp = weeklyXp.reduce((sum, entry) => sum + entry.xp, 0)
  const circumference = 2 * Math.PI * 42
  const ringOffset = circumference - (level.percent / 100) * circumference

  const highlights = [
    { label: 'Tasks completed', value: weekTasks.length, icon: Sparkles, tint: 'bg-us-soft text-us-deep' },
    { label: 'Day streak', value: state.streak, icon: Flame, tint: 'bg-mine-soft text-mine-deep' },
    { label: 'Badges unlocked', value: unlocked.length, icon: Trophy, tint: 'bg-her-soft text-her-deep' },
    { label: 'Cheers sent', value: state.encouragements.length, icon: HeartHandshake, tint: 'bg-lav-soft text-purple-deep' },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Achievements"
        title="Little wins, proudly collected"
        subtitle="XP for showing up for yourself — and for cheering your partner on. Nothing here rewards watching or controlling them, only growing together."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Level card */}
        <section className="relative overflow-hidden rounded-3xl border border-white bg-gradient-to-br from-her-soft/80 via-white to-mine-soft/70 p-5 shadow-[0_24px_60px_-44px_rgba(118,81,165,0.65)] sm:p-6" aria-label="Your level">
          <Star className="absolute -top-4 -right-3 size-28 rotate-12 text-her/10" fill="currentColor" aria-hidden />
          <div className="relative flex items-center gap-5">
            <div className="relative grid size-28 shrink-0 place-items-center">
              <svg viewBox="0 0 100 100" className="size-28 -rotate-90" aria-hidden>
                <circle cx="50" cy="50" r="42" fill="none" stroke="#ffffff" strokeWidth="10" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="#f45b9a" strokeWidth="10" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={ringOffset} />
              </svg>
              <span className="absolute flex flex-col items-center">
                <span className="text-[10px] font-extrabold tracking-wide text-muted-foreground uppercase">Level</span>
                <span className="text-3xl leading-none font-black text-ink">{level.level}</span>
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold tracking-wide text-muted-foreground uppercase">Your XP</p>
              <p className="text-3xl leading-none font-black text-ink">{state.xp.toLocaleString()}</p>
              <p className="mt-1.5 text-xs font-bold text-purple-deep">
                {level.remaining} XP to level {level.level + 1}
              </p>
              <p className="text-[11px] font-semibold text-muted-foreground">
                {level.intoLevel} / {level.perLevel} XP this level
              </p>
            </div>
          </div>
          <p className="relative mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-extrabold text-mine-deep">
            <Flame className="size-3.5" fill="currentColor" aria-hidden /> {state.streak}-day streak — keep it gentle
          </p>
        </section>

        {/* Weekly XP chart */}
        <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-44px_rgba(118,81,165,0.65)] lg:col-span-2" aria-label="XP earned this week">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-black tracking-tight text-ink">This week&apos;s XP</h2>
              <p className="text-xs font-semibold text-muted-foreground">From completed tasks and freshly unlocked badges</p>
            </div>
            <p className="text-2xl font-black text-her-deep">{weekXp} XP</p>
          </div>
          <div className="mt-3 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyXp} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#7c6a93', fontWeight: 700 }} />
                <Tooltip
                  cursor={{ fill: 'rgba(244, 91, 154, 0.08)' }}
                  contentStyle={{ borderRadius: 16, border: '1px solid #f1e3f2', fontSize: 12, fontWeight: 700, color: '#302044' }}
                  formatter={(value) => [`${value} XP`, 'Earned']}
                />
                <Bar dataKey="xp" radius={[8, 8, 8, 8]} maxBarSize={38}>
                  {weeklyXp.map((entry, index) => (
                    <Cell key={index} fill={entry.isToday ? '#f45b9a' : '#c9a6ee'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Weekly highlights */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {highlights.map((item) => (
          <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-white bg-white/80 px-4 py-3 shadow-[0_16px_40px_-32px_rgba(118,81,165,0.6)]">
            <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', item.tint)}>
              <item.icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xl leading-none font-black text-ink">{item.value}</p>
              <p className="mt-1 text-[11px] font-bold text-muted-foreground">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <section aria-label="Badges">
        <div className="mb-3 flex items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-black tracking-tight text-ink">Badges</h2>
            <p className="text-xs font-semibold text-muted-foreground">
              {unlocked.length} of {state.achievements.length} unlocked — tap an unlocked badge to celebrate it again.
            </p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...unlocked, ...locked].map((achievement, index) => (
            <AchievementCard key={achievement.id} achievement={achievement} index={index} />
          ))}
        </div>
      </section>

      {/* XP guide */}
      <section className="rounded-3xl border border-white bg-white/75 p-5 shadow-[0_24px_60px_-46px_rgba(118,81,165,0.6)]" aria-label="How XP works">
        <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-ink">
          <span className="grid size-9 place-items-center rounded-xl bg-mine-soft text-mine-deep">
            <Zap className="size-5" aria-hidden />
          </span>
          How you earn XP
        </h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {XP_RULES.map((rule) => (
            <li key={rule.label} className="flex items-center justify-between gap-3 rounded-xl bg-cream/80 px-3.5 py-2.5 text-sm font-bold text-ink">
              {rule.label}
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-her-deep">{rule.xp} XP</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs font-semibold text-muted-foreground">
          Streaks and XP are here to encourage you, never to guilt you. A missed day is just a day.
        </p>
      </section>
    </div>
  )
}
