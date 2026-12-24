'use client'

import { Flower2, Leaf, Sprout, Sun, TreePine } from 'lucide-react'
import { Pill } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

const FLOWER_COLORS = ['text-her', 'text-purple', 'text-mine', 'text-us', 'text-her-deep', 'text-purple-deep']

export function VirtualGarden() {
  const { state } = useApp()

  const gardenGoals = state.goals.filter((goal) => goal.owner !== 'partner' || goal.visibility === 'shared')
  const completedGoals = gardenGoals.filter((goal) => goal.progress >= 100)
  const completedTasks = state.tasks.filter((task) => task.completed)
  const doneMilestones = gardenGoals.reduce((count, goal) => count + goal.milestones.filter((milestone) => milestone.done).length, 0)
  const flowers = Math.min(completedTasks.length, 18)
  const trees = Math.min(completedGoals.length, 6)
  const sprouts = Math.min(doneMilestones, 12)
  const isBare = flowers + trees + sprouts === 0

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
          Your little garden grows as you do. Every completed task plants a flower, every milestone adds a sprout, and every finished goal grows a tree.
        </p>
        <div className="flex flex-wrap gap-2">
          <Pill tone="pink">
            <Flower2 className="size-3" aria-hidden /> {completedTasks.length} flower{completedTasks.length === 1 ? '' : 's'}
          </Pill>
          <Pill tone="green">
            <Sprout className="size-3" aria-hidden /> {doneMilestones} sprout{doneMilestones === 1 ? '' : 's'}
          </Pill>
          <Pill tone="amber">
            <TreePine className="size-3" aria-hidden /> {completedGoals.length} tree{completedGoals.length === 1 ? '' : 's'}
          </Pill>
        </div>
      </div>

      <section
        aria-label="Your virtual garden"
        className="relative overflow-hidden rounded-[2rem] border-[6px] border-white bg-gradient-to-b from-[#f3f7ff] via-lav-soft to-us-soft/70 shadow-[0_30px_70px_-44px_rgba(118,81,165,0.65)]"
      >
        {/* Sky */}
        <div className="relative px-6 pt-7 pb-5 text-center sm:px-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-extrabold text-purple-deep shadow-sm">
            <Sun className="size-4 text-mine" aria-hidden /> Our little garden · {completedGoals.length + completedTasks.length} things grown
          </span>
          <p className="mx-auto mt-3 max-w-md font-hand text-2xl leading-tight text-purple-deep sm:text-3xl">
            {isBare
              ? 'Every garden starts with one small seed.'
              : trees > 0
                ? 'Look how much has grown from your little steps.'
                : 'Little sprouts are peeking out — keep going.'}
          </p>
        </div>

        {/* Plants */}
        <div className="relative px-4 pb-2 sm:px-8">
          {isBare ? (
            <div className="mx-auto flex max-w-lg flex-col items-center gap-2 rounded-3xl border border-dashed border-white bg-white/50 px-6 py-10 text-center">
              <Sprout className="size-10 text-us-deep" aria-hidden />
              <p className="text-sm font-extrabold text-ink">Nothing planted yet</p>
              <p className="text-xs font-semibold text-muted-foreground">Complete a task or check off a milestone and your first sprout will appear.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Trees row */}
              {trees > 0 && (
                <div className="flex flex-wrap items-end justify-center gap-x-6 gap-y-2" aria-label="Trees from completed goals">
                  {Array.from({ length: trees }).map((_, index) => (
                    <span key={`tree-${index}`} className="flex flex-col items-center gap-1">
                      <TreePine className={cn('text-us-deep drop-shadow-sm', index % 2 === 0 ? 'size-20' : 'size-16')} strokeWidth={1.6} aria-hidden />
                      <span className="h-2 w-6 rounded-full bg-[#d8c9b4]" aria-hidden />
                    </span>
                  ))}
                </div>
              )}

              {/* Sprouts row */}
              {sprouts > 0 && (
                <div className="flex flex-wrap items-end justify-center gap-x-4 gap-y-2" aria-label="Sprouts from milestones">
                  {Array.from({ length: sprouts }).map((_, index) => (
                    <span key={`sprout-${index}`} className="flex flex-col items-center">
                      <Sprout className={cn('text-us', index % 2 === 0 ? 'size-9' : 'size-8 rotate-6')} strokeWidth={2} aria-hidden />
                      <span className="h-1.5 w-4 rounded-full bg-[#d8c9b4]" aria-hidden />
                    </span>
                  ))}
                </div>
              )}

              {/* Flowers row */}
              {flowers > 0 && (
                <div className="flex flex-wrap items-end justify-center gap-x-3 gap-y-2 pb-2" aria-label="Flowers from completed tasks">
                  {Array.from({ length: flowers }).map((_, index) => (
                    <span key={`flower-${index}`} className="flex flex-col items-center">
                      <Flower2 className={cn('drop-shadow-sm', FLOWER_COLORS[index % FLOWER_COLORS.length], index % 3 === 0 ? 'size-10' : 'size-8')} strokeWidth={1.8} aria-hidden />
                      <span className="h-2 w-5 rounded-full bg-[#d8c9b4]" aria-hidden />
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Grass */}
        <div className="relative h-16 bg-gradient-to-b from-us-bar/80 to-us/70">
          <div className="absolute inset-x-0 top-0 flex justify-around text-us-deep/50" aria-hidden>
            {Array.from({ length: 18 }).map((_, index) => (
              <Leaf key={index} className={cn('size-5 -translate-y-2', index % 2 === 0 ? '-rotate-12' : 'rotate-12')} strokeWidth={1.6} />
            ))}
          </div>
          <p className="absolute inset-x-0 bottom-2.5 text-center text-[11px] font-extrabold text-us-deep">
            Grown with {state.xp.toLocaleString()} XP of little steps
          </p>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Flowers', value: completedTasks.length, hint: 'one for every completed task', icon: Flower2, tint: 'bg-her-soft text-her-deep' },
          { label: 'Sprouts', value: doneMilestones, hint: 'one for every milestone checked', icon: Sprout, tint: 'bg-us-soft text-us-deep' },
          { label: 'Trees', value: completedGoals.length, hint: 'one for every finished goal', icon: TreePine, tint: 'bg-mine-soft text-mine-deep' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-white bg-white/80 px-4 py-3 shadow-[0_16px_40px_-32px_rgba(118,81,165,0.6)]">
            <span className={cn('grid size-10 place-items-center rounded-xl', item.tint)}>
              <item.icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xl leading-none font-black text-ink">{item.value}</p>
              <p className="mt-1 text-[11px] font-bold text-muted-foreground">
                {item.label} · {item.hint}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
