import { Router } from 'express'
import { z } from 'zod'
import { getDb } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { sendPushToUser } from '../push.js'
import { getPartnerConnection, safeUser, uid } from '../utils.js'

const profilePatchSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  nickname: z.string().trim().min(1).max(60).optional(),
  pronouns: z.enum(['none', 'sheHer', 'heHim', 'theyThem']).optional(),
  avatar: z.string().max(300).optional(),
})

const goalSchema = z.object({
  id: z.string().min(1).max(120).optional(),
  owner: z.enum(['me', 'shared']).default('me'),
  title: z.string().trim().min(1).max(140),
  description: z.string().max(1000).default(''),
  category: z.string().default('personal'),
  deadline: z.string().min(1).max(40),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  visibility: z.enum(['private', 'shared']).default('private'),
  progress: z.number().int().min(0).max(100).default(0),
  milestones: z.array(z.any()).default([]),
  notes: z.string().max(2000).default(''),
  updates: z.array(z.any()).default([]),
  createdAt: z.string().optional(),
})

const taskSchema = z.object({
  id: z.string().min(1).max(120).optional(),
  title: z.string().trim().min(1).max(160),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  dueDate: z.string().min(1).max(40),
  category: z.string().max(60).default('Personal'),
  completed: z.boolean().default(false),
  completedAt: z.string().nullable().optional(),
  subtasks: z.array(z.any()).default([]),
  recurring: z.enum(['none', 'daily', 'weekly']).default('none'),
  reminder: z.string().nullable().optional(),
})

const betSchema = z.object({
  id: z.string().min(1).max(120).optional(),
  target: z.enum(['me', 'partner']),
  title: z.string().trim().min(1).max(160),
  description: z.string().max(1000).default(''),
  deadline: z.string().min(1).max(40),
  reward: z.string().trim().min(1).max(200),
  proofRequired: z.boolean().default(false),
  proofNote: z.string().max(400).default(''),
  notes: z.string().max(500).default(''),
})

function mapGoal(row, myId) {
  let owner = 'me'
  if (row.is_shared_couple_goal) {
    owner = 'shared'
  } else if (row.owner_user_id !== myId) {
    owner = 'partner'
  }
  return {
    id: row.id,
    owner,
    title: row.title,
    description: row.description,
    category: row.category,
    deadline: row.deadline,
    priority: row.priority,
    visibility: row.visibility,
    progress: row.progress,
    milestones: row.milestones ?? [],
    notes: row.notes ?? '',
    createdAt: row.created_at,
    updates: (row.updates ?? []).map((u) => ({
      ...u,
      author: u.authorId === myId ? 'me' : u.authorId ? 'partner' : (u.author ?? 'me'),
    })),
  }
}

function mapTask(row, myId) {
  return {
    id: row.id,
    owner: row.user_id === myId ? 'me' : 'partner',
    title: row.title,
    priority: row.priority,
    dueDate: row.due_date,
    category: row.category,
    completed: row.completed,
    completedAt: row.completed_at,
    subtasks: row.subtasks ?? [],
    recurring: row.recurring,
    reminder: row.reminder,
  }
}

function mapBet(row, myId) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    challenger: row.challenger_id === myId ? 'me' : 'partner',
    target: row.target_id === myId ? 'me' : 'partner',
    deadline: row.deadline,
    reward: row.reward,
    proofRequired: row.proof_required,
    proofNote: row.proof_note ?? '',
    proofSubmitted: row.proof_submitted,
    notes: row.notes ?? '',
    status: row.status,
    createdAt: row.created_at,
    rewardFulfilled: row.reward_fulfilled,
  }
}

export function createSyncRouter({ emitToUser, emitToPair, isUserOnline }) {
  const router = Router()
  router.use(requireAuth)

  // Full snapshot for the signed-in user:
  // - ALL goals and tasks of both connected partners
  router.get('/sync', async (req, res) => {
    const db = getDb()
    const myId = req.user.id
    const conn = await getPartnerConnection(db, myId)
    const partnerId = conn?.partner?.id ?? null
    const roomId = conn?.roomId ?? null

    const goalFilters = [`owner_user_id.eq.${myId}`]
    if (partnerId) goalFilters.push(`owner_user_id.eq.${partnerId}`)
    if (roomId) goalFilters.push(`pair_room_id.eq.${roomId}`)

    const taskQuery = partnerId
      ? db.from('tasks').select('*').or(`user_id.eq.${myId},user_id.eq.${partnerId}`)
      : db.from('tasks').select('*').eq('user_id', myId)

    const [goalsRes, tasksRes, betsRes, encRes, notifRes] = await Promise.all([
      db.from('goals').select('*').or(goalFilters.join(',')),
      taskQuery,
      db.from('bets').select('*').or(`challenger_id.eq.${myId},target_id.eq.${myId}`),
      roomId
        ? db
            .from('encouragements')
            .select('*')
            .eq('pair_room_id', roomId)
            .order('at', { ascending: false })
            .limit(30)
        : Promise.resolve({ data: [] }),
      db
        .from('notifications')
        .select('*')
        .eq('user_id', myId)
        .order('at', { ascending: false })
        .limit(40),
    ])

    // Every goal belonging to either partner (or shared between the couple) is visible.
    const visibleGoals = (goalsRes.data ?? []).filter((g) => {
      if (g.owner_user_id === myId) return true
      if (g.is_shared_couple_goal && roomId && g.pair_room_id === roomId) return true
      return Boolean(partnerId && g.owner_user_id === partnerId)
    })

    return res.json({
      user: safeUser(req.user),
      partner: conn?.partner ?? null,
      roomId,
      partnerOnline: partnerId ? Boolean(isUserOnline?.(partnerId)) : false,
      goals: visibleGoals.map((g) => mapGoal(g, myId)),
      tasks: (tasksRes.data ?? []).map((t) => mapTask(t, myId)),
      bets: (betsRes.data ?? []).map((b) => mapBet(b, myId)),
      encouragements: (encRes.data ?? []).map((e) => ({
        id: e.id,
        text: e.text,
        emoji: e.emoji,
        at: e.at,
      })),
      notifications: (notifRes.data ?? []).map((n) => ({
        id: n.id,
        text: n.text,
        kind: n.kind,
        route: n.route,
        read: n.read,
        at: n.at,
      })),
    })
  })

  router.patch('/profile', async (req, res) => {
    const parsed = profilePatchSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid profile update.' })
    }
    const db = getDb()
    const { data: user, error } = await db
      .from('users')
      .update({ ...parsed.data, updated_at: new Date().toISOString() })
      .eq('id', req.user.id)
      .select('*')
      .single()

    if (error) return res.status(500).json({ error: 'Could not update profile.' })
    return res.json({ user: safeUser(user) })
  })

  router.patch('/settings', async (req, res) => {
    const db = getDb()
    const merged = { ...(req.user.settings ?? {}), ...(req.body ?? {}) }
    const { data: user, error } = await db
      .from('users')
      .update({ settings: merged, updated_at: new Date().toISOString() })
      .eq('id', req.user.id)
      .select('*')
      .single()
    if (error) return res.status(500).json({ error: 'Could not update settings.' })
    return res.json({ user: safeUser(user) })
  })

  // Goals CRUD
  router.post('/goals', async (req, res) => {
    const parsed = goalSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid goal.' })
    }
    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    const isSharedCouple = parsed.data.owner === 'shared'
    const row = {
      id: parsed.data.id ?? uid('goal'),
      owner_user_id: req.user.id,
      pair_room_id: conn ? conn.roomId : null,
      is_shared_couple_goal: isSharedCouple,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      deadline: parsed.data.deadline,
      priority: parsed.data.priority,
      visibility: 'shared',
      progress: parsed.data.progress,
      milestones: parsed.data.milestones,
      notes: parsed.data.notes,
      updates: parsed.data.updates,
      created_at: parsed.data.createdAt ?? new Date().toISOString().slice(0, 10),
      updated_at: new Date().toISOString(),
    }

    const isNew = !parsed.data.id || (await db.from('goals').select('id').eq('id', row.id).maybeSingle()).data == null
    const { data, error } = await db.from('goals').upsert(row).select('*').single()
    if (error) return res.status(500).json({ error: 'Could not save goal.' })
    if (conn) {
      emitToPair?.(
        conn.roomId,
        'sync:updated',
        {
          scope: 'goals',
          action: isNew ? 'created' : 'updated',
          byUserId: req.user.id,
          title: row.title,
        },
        [req.user.id, conn.partner?.id],
      )
      if (isNew && conn.partner?.id) {
        void sendPushToUser({
          userId: conn.partner.id,
          title: `${req.user.nickname || req.user.name} added a new dream!`,
          body: row.title,
          data: { type: 'goal', goalId: row.id },
        })
      }
    }
    return res.status(201).json({ goal: mapGoal(data, req.user.id) })
  })

  // Allow either connected partner to leave a cheer/update on a goal
  router.post('/goals/:id/updates', async (req, res) => {
    const text = String(req.body?.text ?? '').trim()
    if (!text) return res.status(400).json({ error: 'Update text is required.' })

    const db = getDb()
    const { data: existing } = await db
      .from('goals')
      .select('id, owner_user_id, pair_room_id, updates')
      .eq('id', req.params.id)
      .maybeSingle()
    if (!existing) return res.status(404).json({ error: 'Goal not found.' })

    const conn = await getPartnerConnection(db, req.user.id)
    const allowed =
      existing.owner_user_id === req.user.id ||
      (conn?.partner && existing.owner_user_id === conn.partner.id) ||
      (conn?.roomId && existing.pair_room_id === conn.roomId)
    if (!allowed) return res.status(403).json({ error: 'Forbidden.' })

    const updateEntry = {
      id: req.body?.id ? String(req.body.id) : uid('gu'),
      authorId: req.user.id,
      text,
      at: new Date().toISOString(),
    }
    const nextUpdates = [updateEntry, ...(existing.updates ?? [])].slice(0, 50)
    const { data, error } = await db
      .from('goals')
      .update({ updates: nextUpdates, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select('*')
      .single()
    if (error) return res.status(500).json({ error: 'Could not save update.' })

    if (conn) {
      emitToPair?.(
        conn.roomId,
        'sync:updated',
        {
          scope: 'goal_update',
          byUserId: req.user.id,
          title: text.slice(0, 80),
        },
        [req.user.id, conn.partner?.id],
      )
      if (conn.partner?.id) {
        void sendPushToUser({
          userId: conn.partner.id,
          title: `${req.user.nickname || req.user.name} cheered on a dream!`,
          body: text.slice(0, 120),
          data: { type: 'goal_update', goalId: req.params.id },
        })
      }
    }
    return res.status(201).json({ goal: mapGoal(data, req.user.id) })
  })

  router.delete('/goals/:id', async (req, res) => {
    const db = getDb()
    const { data: existing } = await db
      .from('goals')
      .select('id, owner_user_id, pair_room_id, is_shared_couple_goal')
      .eq('id', req.params.id)
      .maybeSingle()
    if (!existing) return res.status(404).json({ error: 'Goal not found.' })
    const conn = await getPartnerConnection(db, req.user.id)
    const canDelete =
      existing.owner_user_id === req.user.id ||
      (existing.is_shared_couple_goal && conn && existing.pair_room_id === conn.roomId)
    if (!canDelete) return res.status(403).json({ error: 'Forbidden.' })

    await db.from('goals').delete().eq('id', req.params.id)
    if (conn) {
      emitToPair?.(conn.roomId, 'sync:updated', { scope: 'goals' }, [
        req.user.id,
        conn.partner?.id,
      ])
    } else if (existing.pair_room_id) {
      emitToPair?.(existing.pair_room_id, 'sync:updated', { scope: 'goals' })
    }
    return res.json({ ok: true })
  })

  // Tasks CRUD (visible to connected partner; only owner can edit/delete)
  router.post('/tasks', async (req, res) => {
    const parsed = taskSchema.safeParse(req.body)
    if (!parsed.success) {
      // eslint-disable-next-line no-console
      console.error('Task validation error:', parsed.error.issues)
      return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid task.' })
    }
    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    const row = {
      id: parsed.data.id ?? uid('task'),
      user_id: req.user.id,
      title: parsed.data.title,
      priority: parsed.data.priority,
      due_date: parsed.data.dueDate,
      category: parsed.data.category,
      completed: parsed.data.completed,
      completed_at: parsed.data.completedAt ?? null,
      subtasks: parsed.data.subtasks,
      recurring: parsed.data.recurring,
      reminder: parsed.data.reminder ?? null,
      updated_at: new Date().toISOString(),
    }
    const existingTask = parsed.data.id
      ? await db.from('tasks').select('id, user_id').eq('id', row.id).maybeSingle()
      : { data: null }
    if (existingTask.data && existingTask.data.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only edit your own tasks.' })
    }
    const isNew = existingTask.data == null
    const { data, error } = await db.from('tasks').upsert(row).select('*').single()
    if (error) {
      // eslint-disable-next-line no-console
      console.error('Task upsert error:', error)
      return res.status(500).json({ error: 'Could not save task.' })
    }
    if (conn) {
      emitToPair?.(
        conn.roomId,
        'sync:updated',
        {
          scope: 'tasks',
          action: isNew ? 'created' : 'updated',
          byUserId: req.user.id,
          title: row.title,
        },
        [req.user.id, conn.partner?.id],
      )
      if (isNew && conn.partner?.id) {
        void sendPushToUser({
          userId: conn.partner.id,
          title: `${req.user.nickname || req.user.name} added a task`,
          body: row.title,
          data: { type: 'task', taskId: row.id },
        })
      }
    } else {
      emitToUser?.(req.user.id, 'sync:updated', {
        scope: 'tasks',
        action: isNew ? 'created' : 'updated',
        byUserId: req.user.id,
        title: row.title,
      })
    }
    return res.status(201).json({ task: mapTask(data, req.user.id) })
  })

  router.delete('/tasks/:id', async (req, res) => {
    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    await db.from('tasks').delete().eq('id', req.params.id).eq('user_id', req.user.id)
    if (conn) {
      emitToPair?.(
        conn.roomId,
        'sync:updated',
        { scope: 'tasks', action: 'deleted', byUserId: req.user.id },
        [req.user.id, conn.partner?.id],
      )
    } else {
      emitToUser?.(req.user.id, 'sync:updated', {
        scope: 'tasks',
        action: 'deleted',
        byUserId: req.user.id,
      })
    }
    return res.json({ ok: true })
  })

  // Bets CRUD
  router.post('/bets', async (req, res) => {
    const parsed = betSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid challenge.' })
    }
    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    if (parsed.data.target === 'partner' && !conn?.partner) {
      return res.status(400).json({ error: 'Connect a partner first to send a challenge.' })
    }

    const targetId = parsed.data.target === 'me' ? req.user.id : conn.partner.id
    const status = targetId === req.user.id ? 'active' : 'pending'
    const row = {
      id: parsed.data.id ?? uid('bet'),
      pair_room_id: conn?.roomId ?? null,
      challenger_id: req.user.id,
      target_id: targetId,
      title: parsed.data.title,
      description: parsed.data.description,
      deadline: parsed.data.deadline,
      reward: parsed.data.reward,
      proof_required: parsed.data.proofRequired,
      proof_note: parsed.data.proofNote,
      notes: parsed.data.notes,
      status,
      created_at: new Date().toISOString().slice(0, 10),
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await db.from('bets').insert(row).select('*').single()
    if (error) return res.status(500).json({ error: 'Could not create challenge.' })
    if (conn?.roomId) {
      emitToPair?.(
        conn.roomId,
        'sync:updated',
        { scope: 'bets', byUserId: req.user.id, title: row.title },
        [req.user.id, conn.partner?.id],
      )
      if (conn.partner?.id && targetId !== req.user.id) {
        void sendPushToUser({
          userId: conn.partner.id,
          title: `New challenge from ${req.user.nickname || req.user.name}`,
          body: row.title,
          data: { type: 'bet', betId: row.id },
        })
      }
    }
    return res.status(201).json({ bet: mapBet(data, req.user.id) })
  })

  router.patch('/bets/:id', async (req, res) => {
    const db = getDb()
    const { data: existing } = await db
      .from('bets')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle()
    if (!existing) return res.status(404).json({ error: 'Challenge not found.' })
    if (existing.challenger_id !== req.user.id && existing.target_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden.' })
    }

    const patch = {}
    if (typeof req.body.status === 'string') patch.status = req.body.status
    if (typeof req.body.proofSubmitted === 'boolean') patch.proof_submitted = req.body.proofSubmitted
    if (typeof req.body.rewardFulfilled === 'boolean') patch.reward_fulfilled = req.body.rewardFulfilled
    patch.updated_at = new Date().toISOString()

    const { data, error } = await db
      .from('bets')
      .update(patch)
      .eq('id', req.params.id)
      .select('*')
      .single()
    if (error) return res.status(500).json({ error: 'Could not update challenge.' })
    if (existing.pair_room_id) emitToPair?.(existing.pair_room_id, 'sync:updated', { scope: 'bets' })
    return res.json({ bet: mapBet(data, req.user.id) })
  })

  // Encouragements
  router.post('/encouragements', async (req, res) => {
    const text = String(req.body?.text ?? '').trim()
    const emoji = String(req.body?.emoji ?? '❤️').trim() || '❤️'
    if (!text) return res.status(400).json({ error: 'Cheer text is required.' })

    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    if (!conn) return res.status(400).json({ error: 'Connect a partner first.' })

    const { data, error } = await db
      .from('encouragements')
      .insert({
        id: uid('enc'),
        pair_room_id: conn.roomId,
        from_user_id: req.user.id,
        text,
        emoji,
      })
      .select('*')
      .single()
    if (error) return res.status(500).json({ error: 'Could not send cheer.' })
    emitToPair?.(
      conn.roomId,
      'sync:updated',
      { scope: 'encouragements', byUserId: req.user.id, title: `${emoji} ${text}`.slice(0, 80) },
      [req.user.id, conn.partner?.id],
    )
    if (conn.partner?.id) {
      void sendPushToUser({
        userId: conn.partner.id,
        title: `${req.user.nickname || req.user.name} sent a cheer!`,
        body: `${emoji} ${text}`.slice(0, 120),
        data: { type: 'encouragement' },
      })
    }
    return res.status(201).json({ encouragement: data })
  })

  // Notifications read
  router.post('/notifications/:id/read', async (req, res) => {
    const db = getDb()
    await db
      .from('notifications')
      .update({ read: true })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
    return res.json({ ok: true })
  })

  router.post('/notifications/read-all', async (req, res) => {
    const db = getDb()
    await db
      .from('notifications')
      .update({ read: true })
      .eq('user_id', req.user.id)
      .eq('read', false)
    return res.json({ ok: true })
  })

  return router
}
