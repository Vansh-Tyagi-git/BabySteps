'use client'

import { CalendarDays, Check, Clock3, Flag, Heart, Lock, Pencil, Plus, Send, Trash2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { GoalStatusPill } from '@/components/goals/GoalCard'
import { CATEGORY_META, goalOwnerAccent } from '@/components/shared/icons'
import { Avatar, ConfirmDialog, Modal, Pill, ProgressBar, primaryButton, softButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { Goal } from '@/lib/types'
import { cn, daysUntil, formatDate, relativeDay } from '@/lib/utils'

const priorityLabel = { low: 'Low priority', medium: 'Medium priority', high: 'High priority' } as const

export function GoalDetailModal({
  goalId,
  onClose,
  onEdit,
}: {
  goalId: string | null
  onClose: () => void
  onEdit: (goal: Goal) => void
}) {
  const {
    state,
    toggleMilestone,
    addMilestone,
    removeMilestone,
    addGoalUpdate,
    setGoalProgress,
    updateGoal,
    deleteGoal,
  } = useApp()
  const goal = state.goals.find((g) => g.id === goalId) ?? null
  const [newMilestone, setNewMilestone] = useState('')
  const [updateText, setUpdateText] = useState('')
  const [noteDraft, setNoteDraft] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    setNewMilestone('')
    setUpdateText('')
    setNoteDraft(goal?.notes ?? '')
    setConfirmDelete(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goalId])

  if (!goal) {
    return <Modal open={false} onClose={onClose} title="Goal">{null}</Modal>
  }

  const editable = goal.owner !== 'partner'
  const meta = CATEGORY_META[goal.category]
  const accent = goalOwnerAccent[goal.owner]
  const partnerName = state.partner.nickname || 'Partner'
  const myName = state.profile.nickname || state.profile.name
  const ownerLabel = goal.owner === 'me' ? 'My goal' : goal.owner === 'shared' ? 'Our goal' : `${partnerName}’s goal`
  const ownerTone = goal.owner === 'me' ? 'amber' : goal.owner === 'shared' ? 'green' : 'pink'
  const doneCount = goal.milestones.filter((m) => m.done).length
  const remaining = daysUntil(goal.deadline)
  const deadlineTone = goal.progress >= 100 ? 'text-us-deep' : remaining < 0 ? 'text-destructive' : remaining <= 7 ? 'text-mine-deep' : 'text-muted-foreground'

  const submitMilestone = (event: React.FormEvent) => {
    event.preventDefault()
    if (!newMilestone.trim()) return
    addMilestone(goal.id, newMilestone)
    setNewMilestone('')
  }

  const submitUpdate = (event: React.FormEvent) => {
    event.preventDefault()
    if (!updateText.trim()) return
    addGoalUpdate(goal.id, updateText, 'me')
    setUpdateText('')
  }

  return (
    <>
      <Modal
        open={Boolean(goalId)}
        onClose={onClose}
        size="lg"
        title={goal.title}
        description={`${meta.label} · ${ownerLabel}`}
        footer={
          editable ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-extrabold text-destructive transition-colors hover:bg-destructive/10"
              >
                <Trash2 className="size-4" aria-hidden /> Delete goal
              </button>
              <button
                type="button"
                onClick={() => onEdit(goal)}
                className={primaryButton}
              >
                <Pencil className="size-4" aria-hidden /> Edit goal
              </button>
            </div>
          ) : (
            <p className="text-center text-xs font-semibold text-muted-foreground">
              {partnerName} shared this goal with you. You can cheer them on, but only they can edit it.
            </p>
          )
        }
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('grid size-10 place-items-center rounded-xl', meta.tint)}>
              <meta.Icon className="size-5" aria-hidden />
            </span>
            <Pill tone={ownerTone}>{ownerLabel}</Pill>
            <GoalStatusPill goal={goal} />
            <Pill tone="outline">
              <Flag className="size-3" aria-hidden /> {priorityLabel[goal.priority]}
            </Pill>
            <Pill tone="outline">
              {goal.visibility === 'private' ? <Lock className="size-3" aria-hidden /> : <Users className="size-3" aria-hidden />}
              {goal.visibility === 'private' ? 'Private' : 'Shared with partner'}
            </Pill>
          </div>

          {goal.description && <p className="text-sm leading-relaxed text-ink/85 text-pretty">{goal.description}</p>}

          <section className={cn('rounded-2xl p-4', accent.soft)} aria-label="Goal progress">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className={cn('text-3xl font-black', accent.text)}>{goal.progress}%</p>
                <p className="text-xs font-bold text-muted-foreground">overall progress</p>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <CalendarDays className="size-3.5" aria-hidden />
                <span className={deadlineTone}>
                  {goal.progress >= 100
                    ? `Finished ${formatDate(goal.deadline)}`
                    : remaining < 0
                      ? `Overdue by ${Math.abs(remaining)} day${Math.abs(remaining) === 1 ? '' : 's'}`
                      : remaining === 0
                        ? 'Due today'
                        : `${remaining} day${remaining === 1 ? '' : 's'} left · ${formatDate(goal.deadline)}`}
                </span>
              </p>
            </div>
            <ProgressBar
              className="mt-3"
              size="lg"
              value={goal.progress}
              tone={goal.owner === 'partner' ? 'her' : goal.owner === 'shared' ? 'us' : 'mine'}
              label={`${goal.title}: ${goal.progress}% complete`}
            />
            {goal.milestones.length === 0 && editable && (
              <div className="mt-4">
                <label htmlFor="goal-progress-slider" className="mb-1.5 block text-xs font-extrabold text-ink">
                  Drag to update your progress
                </label>
                <input
                  id="goal-progress-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={goal.progress}
                  onChange={(event) => setGoalProgress(goal.id, Number(event.target.value))}
                  className="h-2 w-full cursor-pointer accent-[#f45b9a]"
                />
              </div>
            )}
            {goal.milestones.length > 0 && editable && (
              <p className="mt-2 text-xs font-semibold text-muted-foreground">
                {doneCount} of {goal.milestones.length} milestones checked — progress updates automatically.
              </p>
            )}
          </section>

          <section aria-label="Milestones">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-ink">
                Milestones{' '}
                <span className="font-bold text-muted-foreground">
                  {goal.milestones.length > 0 ? `(${doneCount}/${goal.milestones.length})` : ''}
                </span>
              </h3>
            </div>
            {goal.milestones.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-4 py-3 text-xs text-muted-foreground">
                No milestones yet{editable ? ' — add a few little steps below.' : '.'}
              </p>
            ) : (
              <ul className="space-y-2">
                {goal.milestones.map((milestone) => (
                  <li key={milestone.id} className="flex items-center gap-3 rounded-xl border border-border bg-white px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleMilestone(goal.id, milestone.id)}
                      disabled={!editable}
                      aria-pressed={milestone.done}
                      aria-label={`${milestone.done ? 'Mark as not done' : 'Mark as done'}: ${milestone.title}`}
                      className={cn(
                        'grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors disabled:cursor-default',
                        milestone.done ? 'border-us-bar bg-us-bar text-white' : editable ? 'border-input bg-white text-transparent hover:border-us-bar' : 'border-input bg-white text-transparent',
                      )}
                    >
                      <Check className="size-3.5" strokeWidth={3} aria-hidden />
                    </button>
                    <span className={cn('min-w-0 flex-1 text-sm font-semibold', milestone.done ? 'text-muted-foreground line-through' : 'text-ink')}>
                      {milestone.title}
                    </span>
                    {editable && (
                      <button
                        type="button"
                        onClick={() => removeMilestone(goal.id, milestone.id)}
                        aria-label={`Remove milestone: ${milestone.title}`}
                        className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-her-soft hover:text-her-deep"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {editable && (
              <form onSubmit={submitMilestone} className="mt-3 flex gap-2">
                <label htmlFor="new-milestone" className="sr-only">
                  Add a milestone
                </label>
                <input
                  id="new-milestone"
                  value={newMilestone}
                  onChange={(event) => setNewMilestone(event.target.value)}
                  placeholder="Add a little step…"
                  maxLength={80}
                  className="input-soft h-10 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20"
                />
                <button type="submit" disabled={!newMilestone.trim()} className={cn(softButton, 'h-10 shrink-0 px-4')}>
                  <Plus className="size-4" aria-hidden /> Add
                </button>
              </form>
            )}
          </section>

          {(goal.notes || editable) && (
            <section aria-label="Notes">
              <h3 className="mb-2 text-sm font-extrabold text-ink">Notes</h3>
              {editable ? (
                <div>
                  <label htmlFor="goal-notes" className="sr-only">
                    Notes for this goal
                  </label>
                  <textarea
                    id="goal-notes"
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    rows={2}
                    placeholder="Little reminders, resources, reflections…"
                    className="input-soft min-h-20 px-3.5 py-2.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20"
                  />
                  {noteDraft !== goal.notes && (
                    <button
                      type="button"
                      onClick={() => {
                        updateGoal(goal.id, { notes: noteDraft.trim() })
                      }}
                      className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-full bg-lav-soft px-4 text-xs font-extrabold text-purple-deep transition-colors hover:bg-lav"
                    >
                      Save note
                    </button>
                  )}
                </div>
              ) : (
                <p className="rounded-xl bg-muted px-4 py-3 text-sm text-ink/80">{goal.notes}</p>
              )}
            </section>
          )}

          <section aria-label="Updates and encouragement">
            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-ink">
              <Heart className="size-4 text-her" aria-hidden /> Updates & encouragement
            </h3>
            {goal.updates.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-4 py-3 text-xs text-muted-foreground">
                No updates yet. Leave the first little note of encouragement.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {goal.updates.map((update) => {
                  const isMine = update.author === 'me'
                  return (
                    <li key={update.id} className="flex items-start gap-2.5">
                      <Avatar
                        size="xs"
                        src={isMine ? state.profile.avatar : state.partner.avatar}
                        name={isMine ? myName : partnerName}
                        ring={false}
                      />
                      <div className={cn('min-w-0 flex-1 rounded-2xl px-3.5 py-2.5', isMine ? 'bg-lav-soft' : 'bg-her-soft')}>
                        <p className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-muted-foreground">
                          <span>{isMine ? myName : partnerName}</span>
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Clock3 className="size-3" aria-hidden /> {relativeDay(update.at)}
                          </span>
                        </p>
                        <p className="mt-0.5 text-sm text-ink text-pretty">{update.text}</p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
            <form onSubmit={submitUpdate} className="mt-3 flex gap-2">
              <label htmlFor="goal-update" className="sr-only">
                {editable ? 'Share an update' : 'Send encouragement'}
              </label>
              <input
                id="goal-update"
                value={updateText}
                onChange={(event) => setUpdateText(event.target.value)}
                placeholder={editable ? 'Share a small win…' : `Send ${partnerName} a little encouragement…`}
                maxLength={160}
                className="input-soft h-10 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/20"
              />
              <button type="submit" disabled={!updateText.trim()} className={cn(primaryButton, 'h-10 shrink-0 px-4')}>
                <Send className="size-4" aria-hidden /> Send
              </button>
            </form>
          </section>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteGoal(goal.id)
          onClose()
        }}
        title="Delete this goal?"
        description={`“${goal.title}” and its milestones will be removed for good. This can’t be undone.`}
        confirmLabel="Delete goal"
        destructive
      />
    </>
  )
}
