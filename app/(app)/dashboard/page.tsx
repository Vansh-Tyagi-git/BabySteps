'use client'

import { Heart, HeartHandshake, Sparkles, Star, Users } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { DashboardHero } from '@/components/dashboard/DashboardHero'
import { GoalColumn } from '@/components/dashboard/GoalColumn'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { QuoteCard } from '@/components/dashboard/QuoteCard'
import { TodayTasks } from '@/components/dashboard/TodayTasks'
import { GoalDetailModal } from '@/components/goals/GoalDetailModal'
import { GoalFormModal } from '@/components/goals/GoalFormModal'
import { EmptyState, PageHeader, primaryButton } from '@/components/shared/ui'
import { partnerGoalsTitle } from '@/lib/partner'
import { useApp } from '@/lib/store'
import type { Goal, Owner } from '@/lib/types'

function sortForColumn(goals: Goal[]) {
  const rank = (goal: Goal) => (goal.progress >= 100 ? 2 : goal.progress <= 0 ? 1 : 0)
  return [...goals].sort((a, b) => rank(a) - rank(b) || b.progress - a.progress)
}

export default function DashboardPage() {
  const { state, isLiveSession } = useApp()
  const [openGoalId, setOpenGoalId] = useState<string | null>(null)
  const [goalForm, setGoalForm] = useState<{ open: boolean; goal: Goal | null; owner: Owner }>({ open: false, goal: null, owner: 'me' })

  const connected = state.partner.status === 'connected'
  const pending = state.partner.status === 'pending'
  const partnerName = state.partner.nickname || 'your partner'
  const partnerTitle = partnerGoalsTitle(state.partner)
  const myName = state.profile.nickname || state.profile.name
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const partnerGoals = connected ? sortForColumn(state.goals.filter((g) => g.owner === 'partner')) : []
  const sharedGoals = sortForColumn(state.goals.filter((g) => g.owner === 'shared'))
  const myGoals = sortForColumn(state.goals.filter((g) => g.owner === 'me'))

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Welcome home"
        title={`${greeting}, ${myName}`}
        subtitle={
          connected
            ? `You and ${partnerName} are growing together. Here is your little universe today.`
            : pending
              ? `Your invitation for ${partnerName} is waiting for acceptance — you can still dream and plan on your own meanwhile.`
              : 'Your little universe is all yours. Write a dream, take a tiny step, and invite your partner whenever you are ready.'
        }
        action={
          <>
            {!connected && (
              <Link href="/connect" className="inline-flex h-11 items-center gap-2 rounded-full border border-white bg-white px-5 text-sm font-extrabold text-purple-deep transition-colors hover:bg-lav-soft">
                <HeartHandshake className="size-4" aria-hidden /> {pending ? 'View invitation' : 'Connect partner'}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setGoalForm({ open: true, goal: null, owner: 'me' })}
              className={primaryButton}
            >
              <Sparkles className="size-4" aria-hidden /> New dream
            </button>
          </>
        }
      />

      {!isLiveSession && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mine/40 bg-mine-soft/75 px-4 py-3 text-sm font-bold text-mine-deep">
          <span>Viewing local browser data. Sign in with your babysteps. account to load your real dreams and live chat.</span>
          <Link href="/login" className="inline-flex h-9 items-center rounded-full bg-white px-4 text-xs font-extrabold text-her-deep shadow-sm hover:bg-her-soft">
            Sign in to sync
          </Link>
        </div>
      )}

      <DashboardHero />

      <div className="grid gap-4 lg:grid-cols-3">
        <GoalColumn
          owner="partner"
          title={partnerTitle}
          icon={<Heart className="size-[18px]" fill="currentColor" aria-hidden />}
          avatarSrc={connected ? state.partner.avatar : undefined}
          avatarName={partnerName}
          greeting={connected ? `Keep going, ${partnerName}!` : 'A space for your partner'}
          subline="Connect your partner to cheer them on"
          headline={connected ? `All of ${partnerName}’s goals appear here so you can cheer each other on.` : 'When you connect, your partner’s goals will appear here.'}
          goals={partnerGoals}
          limit={3}
          viewAllHref="/partner"
          onOpen={(goal) => setOpenGoalId(goal.id)}
          empty={
            !connected ? (
              <EmptyState
                icon={pending ? <HeartHandshake className="size-6" aria-hidden /> : <HeartHandshake className="size-6" aria-hidden />}
                title={pending ? 'Invitation pending' : 'No partner yet'}
                description={
                  pending
                    ? `Once ${partnerName} accepts, the goals they share with you will show up right here.`
                    : 'Connect your partner to follow the goals they share and send a little encouragement.'
                }
                action={
                  <Link href="/connect" className={primaryButton}>
                    {pending ? 'View invitation' : 'Connect partner'}
                  </Link>
                }
              />
            ) : (
              <EmptyState
                icon={<Heart className="size-6" aria-hidden />}
                title="Nothing shared yet"
                description={`When ${partnerName} marks a goal as shared, it will appear here for you to cheer on.`}
              />
            )
          }
        />

        <GoalColumn
          owner="shared"
          title="Our Goals"
          icon={<Users className="size-[18px]" aria-hidden />}
          avatarName="Us"
          greeting="Together, we can do more!"
          subline="No shared goals yet"
          headline="Shared dreams with joint milestones, updates from both of you and one combined progress bar."
          goals={sharedGoals}
          limit={2}
          viewAllHref="/our-dreams"
          onOpen={(goal) => setOpenGoalId(goal.id)}
          empty={
            <EmptyState
              icon={<Users className="size-6" aria-hidden />}
              title="Plan something together"
              description="A dream trip, a first home, a little savings pot — start one shared goal and grow it step by step."
              action={
                <Link href="/our-dreams?new=1" className={primaryButton}>
                  <Sparkles className="size-4" aria-hidden /> Create a shared goal
                </Link>
              }
            />
          }
        />

        <GoalColumn
          owner="me"
          title="My Goals"
          icon={<Star className="size-[18px]" fill="currentColor" aria-hidden />}
          avatarSrc={state.profile.avatar}
          avatarName={myName}
          greeting={`You're doing great, ${myName}!`}
          subline="Your first dream is waiting"
          headline="Your personal dreams, milestones and notes — share only what you want to."
          goals={myGoals}
          limit={3}
          viewAllHref="/dreams"
          onOpen={(goal) => setOpenGoalId(goal.id)}
          empty={
            <EmptyState
              icon={<Sparkles className="size-6" aria-hidden />}
              title="Your first dream awaits"
              description="Write down one thing you would love to achieve. Break it into a few little steps and begin."
              action={
                <button type="button" onClick={() => setGoalForm({ open: true, goal: null, owner: 'me' })} className={primaryButton}>
                  <Sparkles className="size-4" aria-hidden /> New dream
                </button>
              }
            />
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <TodayTasks />
        <QuoteCard />
        <QuickActions />
      </div>

      <GoalDetailModal
        goalId={openGoalId}
        onClose={() => setOpenGoalId(null)}
        onEdit={(goal) => {
          setOpenGoalId(null)
          setGoalForm({ open: true, goal, owner: goal.owner })
        }}
      />
      <GoalFormModal
        open={goalForm.open}
        owner={goalForm.owner}
        goal={goalForm.goal}
        onClose={() => setGoalForm({ open: false, goal: null, owner: 'me' })}
      />
    </div>
  )
}
