'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Check, HeartHandshake, Lock, MessageCircle, NotebookPen, Send, Share2, Sparkles, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Avatar, Pill, PageHeader, primaryButton } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { Review, ReviewAnswers } from '@/lib/types'
import { cn, formatDate, relativeDay, weekLabel, weekStart } from '@/lib/utils'

const QUESTIONS: { key: keyof ReviewAnswers; label: string; placeholder: string }[] = [
  { key: 'accomplished', label: 'What did I accomplish this week?', placeholder: 'Little wins count too — finished a module, kept a habit, showed up…' },
  { key: 'challenged', label: 'What challenged me?', placeholder: 'What felt hard or drained your energy?' },
  { key: 'proud', label: 'What am I proud of?', placeholder: 'Something you did that made you quietly proud.' },
  { key: 'improve', label: 'What do I want to improve next week?', placeholder: 'One small, kind change is enough.' },
  { key: 'support', label: 'How can my partner support me?', placeholder: 'A specific ask — a quiet hour, a check-in, a hug after a long day…' },
]

const EMPTY_ANSWERS: ReviewAnswers = { accomplished: '', challenged: '', proud: '', improve: '', support: '' }
const REVIEW_REACTIONS = ['❤️', '⭐', '👏', '🎉']

function answersFrom(review: Review | undefined): ReviewAnswers {
  return review ? { ...review.answers } : { ...EMPTY_ANSWERS }
}

export default function ReviewsPage() {
  const { state, saveReview, addReviewComment, addReviewReaction, toast } = useApp()
  const currentWeek = weekStart(0)
  const myCurrent = state.reviews.find((review) => review.author === 'me' && review.week === currentWeek)

  const [answers, setAnswers] = useState<ReviewAnswers>(() => answersFrom(myCurrent))
  const [shared, setShared] = useState(myCurrent ? myCurrent.shared : true)
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [savedFlash, setSavedFlash] = useState(false)

  useEffect(() => {
    setAnswers(answersFrom(myCurrent))
    setShared(myCurrent ? myCurrent.shared : true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myCurrent?.id])

  const connected = state.partner.status === 'connected'
  const partnerName = state.partner.nickname || 'Partner'
  const myName = state.profile.nickname || state.profile.name

  const pastReviews = useMemo(
    () =>
      state.reviews
        .filter((review) => review.week !== currentWeek)
        .filter((review) => review.author === 'me' || (connected && review.shared))
        .sort((a, b) => (a.week < b.week ? 1 : -1)),
    [state.reviews, currentWeek, connected],
  )

  const filledCount = QUESTIONS.filter((question) => answers[question.key].trim().length > 0).length
  const changed = JSON.stringify(answers) !== JSON.stringify(answersFrom(myCurrent)) || shared !== (myCurrent ? myCurrent.shared : true)

  const handleSave = () => {
    if (!answers.accomplished.trim()) {
      toast('Tell us at least one thing you accomplished this week.', 'warn')
      return
    }
    saveReview(answers, shared)
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 2200)
  }

  const submitComment = (reviewId: string) => {
    const draft = (commentDrafts[reviewId] ?? '').trim()
    if (!draft) return
    addReviewComment(reviewId, draft)
    setCommentDrafts((current) => ({ ...current, [reviewId]: '' }))
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Reviews & Reflections"
        title="Look back, gently, together"
        subtitle="Five little questions at the end of each week. Your reflections are private by default — share them only if you want a cheer or a hug."
      />

      {/* Weekly form */}
      <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-[0_24px_60px_-44px_rgba(118,81,165,0.65)] sm:p-6" aria-label="This week's review">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-hand text-2xl leading-none text-her-deep">This week · {weekLabel(currentWeek)}</p>
            <h2 className="mt-1 text-xl font-black tracking-tight text-ink sm:text-2xl">{myCurrent ? 'Your reflection so far' : 'How was your week?'}</h2>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">
              {filledCount} of {QUESTIONS.length} questions answered{myCurrent ? ` · last saved ${relativeDay(myCurrent.createdAt)}` : ''}
            </p>
          </div>
          {myCurrent && (
            <Pill tone={myCurrent.shared ? 'green' : 'purple'}>
              {myCurrent.shared ? (
                <>
                  <Users className="size-3" aria-hidden /> Shared with {partnerName}
                </>
              ) : (
                <>
                  <Lock className="size-3" aria-hidden /> Private
                </>
              )}
            </Pill>
          )}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {QUESTIONS.map((question, index) => (
            <div key={question.key} className={cn(index === QUESTIONS.length - 1 && 'lg:col-span-2')}>
              <label htmlFor={`review-${question.key}`} className="mb-1.5 flex items-start gap-2 text-sm font-extrabold text-ink">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-her-soft text-[10px] font-black text-her-deep">{index + 1}</span>
                {question.label}
              </label>
              <textarea
                id={`review-${question.key}`}
                value={answers[question.key]}
                onChange={(event) => setAnswers((current) => ({ ...current, [question.key]: event.target.value }))}
                rows={2}
                maxLength={500}
                placeholder={question.placeholder}
                className="input-soft min-h-20 px-3.5 py-2.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
              />
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-border/80 bg-cream/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={shared} onChange={(event) => setShared(event.target.checked)} className="mt-0.5 size-4.5 rounded accent-[#f45b9a]" />
            <span>
              <span className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                <Share2 className="size-4 text-purple" aria-hidden /> Share this reflection with {connected ? partnerName : 'my partner'}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {shared ? 'They can read it and leave a supportive comment or reaction.' : 'Only you can see this — it stays completely private.'}
              </span>
            </span>
          </label>
          <button type="button" onClick={handleSave} disabled={!changed && Boolean(myCurrent)} className={cn(primaryButton, 'shrink-0')}>
            <AnimatePresence mode="wait" initial={false}>
              {savedFlash ? (
                <motion.span key="saved" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="inline-flex items-center gap-1.5">
                  <Check className="size-4" aria-hidden /> Saved
                </motion.span>
              ) : (
                <motion.span key="save" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-flex items-center gap-1.5">
                  <NotebookPen className="size-4" aria-hidden /> {myCurrent ? 'Update reflection' : 'Save reflection'}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
        {!myCurrent && (
          <p className="mt-2 text-xs font-semibold text-muted-foreground">Saving your weekly review earns you +30 XP.</p>
        )}
      </section>

      {/* Past shared reflections */}
      <section aria-label="Past reflections" className="space-y-4">
        <h2 className="text-xl font-black tracking-tight text-ink">Past weeks</h2>

        {pastReviews.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-white/60 px-6 py-10 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-her-soft to-lav-soft text-her-deep">
              <NotebookPen className="size-7" aria-hidden />
            </span>
            <p className="mt-3 font-extrabold text-ink">No reflections yet</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground text-pretty">
              {connected
                ? `Your saved reflections and ${partnerName}’s shared ones will gather here week by week.`
                : 'Your saved reflections will gather here week by week. Your partner’s shared reflections will appear once you connect.'}
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 xl:grid-cols-2">
            {pastReviews.map((review) => {
              const isPartner = review.author === 'partner'
              const authorName = isPartner ? partnerName : myName
              const authorAvatar = isPartner ? state.partner.avatar : state.profile.avatar
              return (
                <motion.li
                  key={review.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.35 }}
                  className={cn(
                    'flex flex-col rounded-3xl border p-5 shadow-[0_22px_50px_-40px_rgba(118,81,165,0.6)]',
                    isPartner ? 'border-her-soft bg-gradient-to-br from-her-soft/45 via-white to-white' : 'border-white bg-white/85',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={authorAvatar} name={authorName} size="md" />
                      <div>
                        <p className="text-sm font-extrabold text-ink">{authorName}’s week</p>
                        <p className="text-[11px] font-semibold text-muted-foreground">{weekLabel(review.week)}</p>
                      </div>
                    </div>
                    <Pill tone={isPartner ? 'pink' : 'purple'}>{isPartner ? 'Shared with you' : review.shared ? `Shared with ${partnerName}` : 'Private'}</Pill>
                  </div>

                  <dl className="mt-4 space-y-3">
                    {QUESTIONS.map((question) => (
                      <div key={question.key}>
                        <dt className="text-[11px] font-extrabold tracking-wide text-muted-foreground uppercase">{question.label}</dt>
                        <dd className="mt-0.5 text-sm leading-relaxed text-ink/85 text-pretty">{review.answers[question.key] || '—'}</dd>
                      </div>
                    ))}
                  </dl>

                  {/* Reactions */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                    <span className="text-[11px] font-extrabold tracking-wide text-muted-foreground uppercase">Reactions</span>
                    {REVIEW_REACTIONS.map((emoji) => {
                      const mine = review.reactions.some((reaction) => reaction.by === 'me' && reaction.emoji === emoji)
                      const count = review.reactions.filter((reaction) => reaction.emoji === emoji).length
                      return (
                        <button
                          key={emoji}
                          type="button"
                          aria-pressed={mine}
                          aria-label={`React with ${emoji}${count ? `, ${count} reaction${count === 1 ? '' : 's'}` : ''}`}
                          onClick={() => addReviewReaction(review.id, emoji)}
                          className={cn(
                            'inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-sm transition-colors',
                            mine ? 'border-her bg-her-soft' : 'border-border bg-white hover:bg-her-soft/60',
                          )}
                        >
                          <span aria-hidden>{emoji}</span>
                          {count > 0 && <span className="text-[11px] font-extrabold text-ink">{count}</span>}
                        </button>
                      )
                    })}
                  </div>

                  {/* Comments */}
                  <div className="mt-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-muted-foreground uppercase">
                      <MessageCircle className="size-3.5" aria-hidden /> Supportive notes
                    </p>
                    {review.comments.length === 0 ? (
                      <p className="mt-2 text-xs text-muted-foreground">No notes yet. Leave a little kindness below.</p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {review.comments.map((comment) => (
                          <li key={comment.id} className="rounded-2xl bg-white px-3.5 py-2.5 text-sm">
                            <p className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-muted-foreground">
                              <span>{comment.author === 'me' ? myName : partnerName}</span>
                              <span className="font-semibold">{relativeDay(comment.at)}</span>
                            </p>
                            <p className="mt-0.5 text-ink text-pretty">{comment.text}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                    <form
                      onSubmit={(event) => {
                        event.preventDefault()
                        submitComment(review.id)
                      }}
                      className="mt-2.5 flex gap-2"
                    >
                      <label htmlFor={`comment-${review.id}`} className="sr-only">
                        Add a supportive note to {authorName}&apos;s reflection
                      </label>
                      <input
                        id={`comment-${review.id}`}
                        value={commentDrafts[review.id] ?? ''}
                        onChange={(event) => setCommentDrafts((current) => ({ ...current, [review.id]: event.target.value }))}
                        placeholder={isPartner ? `Write something kind for ${partnerName}…` : 'Add a note to remember this week…'}
                        maxLength={200}
                        className="input-soft h-10 px-3.5 text-sm focus:border-her focus:ring-3 focus:ring-her/15"
                      />
                      <button type="submit" disabled={!(commentDrafts[review.id] ?? '').trim()} aria-label="Add note" className={cn(primaryButton, 'h-10 shrink-0 px-4')}>
                        <Send className="size-4" aria-hidden />
                      </button>
                    </form>
                  </div>
                </motion.li>
              )
            })}
          </ul>
        )}
      </section>

      <p className="flex items-start gap-2 rounded-2xl bg-lav-soft/70 px-4 py-3 text-xs leading-relaxed font-semibold text-purple-deep">
        <HeartHandshake className="mt-0.5 size-4 shrink-0" aria-hidden />
        Reflections are private by default. {connected ? `${partnerName} can only see the weeks you chose to share` : 'When you connect a partner, they will only ever see the weeks you choose to share'}, and nothing is ever shared publicly. {formatDate(weekStart(0), { month: 'long', day: 'numeric' })} starts this week.
        <Sparkles className="hidden size-3.5 shrink-0" aria-hidden />
      </p>
    </div>
  )
}
