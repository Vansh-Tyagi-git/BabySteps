'use client'

import { Sparkles } from 'lucide-react'
import Image from 'next/image'
import { useApp } from '@/lib/store'
import { averageProgress, todayISO } from '@/lib/utils'

export function DashboardHero() {
  const { state } = useApp()
  const myGoals = state.goals.filter((g) => g.owner === 'me')
  const today = todayISO()
  const todaysTasks = state.tasks.filter((t) => t.dueDate === today)
  const doneToday = todaysTasks.filter((t) => t.completed).length
  const connected = state.partner.status === 'connected'
  const overall = averageProgress(myGoals)

  const motivational = connected
    ? `${doneToday} of ${todaysTasks.length} little tasks done today${myGoals.length ? ` · ${overall}% toward your dreams` : ''}`
    : 'Your space, your pace — one little step at a time.'

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white shadow-[0_30px_70px_-40px_rgba(118,81,165,0.65)]">
      <Image
        src="/images/dashboard-banner.webp"
        alt="A couple sitting on a cloud under a starry lavender and pink sky with a shooting star"
        width={1493}
        height={640}
        priority
        className="h-[220px] w-full object-cover sm:h-[270px] lg:h-[300px]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#fff9f4]/90 via-[#fff9f4]/45 to-transparent sm:from-[#fff9f4]/85 sm:via-[#fff9f4]/25 sm:to-transparent" />

      <div className="absolute inset-0 flex flex-col justify-center gap-2.5 p-5 sm:p-8 lg:max-w-[56%] lg:p-10">
        <p className="font-hand text-[1.75rem] leading-[1.05] text-purple-deep sm:text-4xl lg:text-[3.1rem]">
          Little steps. Big dreams. Us.
        </p>
        <p className="max-w-sm text-sm font-bold text-ink/70 text-pretty">{motivational}</p>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-extrabold text-ink shadow-sm sm:hidden">
          <Sparkles className="size-3.5 text-her" aria-hidden /> Keep going! You&apos;re doing great together!
        </span>
      </div>

      <div className="absolute right-5 bottom-5 hidden items-center gap-3 rounded-2xl border border-white bg-white/92 px-4 py-3 shadow-[0_20px_40px_-24px_rgba(84,52,127,0.6)] backdrop-blur sm:flex lg:right-8 lg:bottom-7">
        <span className="grid size-10 place-items-center rounded-xl bg-mine-soft text-mine-deep">
          <Sparkles className="size-5" aria-hidden />
        </span>
        <span>
          <span className="block text-sm font-extrabold text-ink">Keep going!</span>
          <span className="block text-xs font-semibold text-muted-foreground">You&apos;re doing great together!</span>
        </span>
      </div>
    </section>
  )
}
