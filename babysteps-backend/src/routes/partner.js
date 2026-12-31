import { Router } from 'express'
import { z } from 'zod'
import { getDb } from '../db.js'
import { sendPartnerInviteEmail } from '../mailer.js'
import { requireAuth } from '../middleware/auth.js'
import { sendPushToUser } from '../push.js'
import {
  buildPairRoomId,
  getPartnerConnection,
  normalizeEmail,
  sortPairIds,
  uid,
} from '../utils.js'

const inviteSchema = z.object({
  email: z.string().trim().email().max(160),
  nickname: z.string().trim().min(1).max(60),
  pronouns: z.enum(['none', 'sheHer', 'heHim', 'theyThem']).default('none'),
})

export function createPartnerRouter({ emitToUser, emitToPair }) {
  const router = Router()
  router.use(requireAuth)

  // List sent pending invite + incoming pending invitations for this user
  router.get('/invites', async (req, res) => {
    const db = getDb()
    const myEmail = normalizeEmail(req.user.email)

    const [{ data: outgoing }, { data: incoming }] = await Promise.all([
      db
        .from('partner_invitations')
        .select('*')
        .eq('inviter_id', req.user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false }),
      db
        .from('partner_invitations')
        .select('id, inviter_id, invitee_email, invitee_nickname, invitee_pronouns, status, created_at')
        .eq('invitee_email', myEmail)
        .eq('status', 'pending')
        .order('created_at', { ascending: false }),
    ])

    // Attach inviter basic info for incoming invites
    const inviterIds = [...new Set((incoming ?? []).map((i) => i.inviter_id))]
    let invitersById = {}
    if (inviterIds.length > 0) {
      const { data: inviters } = await db
        .from('users')
        .select('id, email, name, nickname, pronouns, avatar')
        .in('id', inviterIds)
      invitersById = Object.fromEntries((inviters ?? []).map((u) => [u.id, u]))
    }

    return res.json({
      outgoing: outgoing ?? [],
      incoming: (incoming ?? []).map((i) => ({
        ...i,
        inviter: invitersById[i.inviter_id] ?? null,
      })),
    })
  })

  // Send partner invitation
  router.post('/invite', async (req, res) => {
    const parsed = inviteSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid invite.' })
    }

    const db = getDb()
    const inviteeEmail = normalizeEmail(parsed.data.email)
    if (inviteeEmail === normalizeEmail(req.user.email)) {
      return res.status(400).json({ error: 'You cannot invite yourself.' })
    }

    const existingConn = await getPartnerConnection(db, req.user.id)
    if (existingConn) {
      return res.status(409).json({ error: 'You are already connected to a partner.' })
    }

    // Cancel any older pending invites sent by me
    await db
      .from('partner_invitations')
      .update({ status: 'cancelled', responded_at: new Date().toISOString() })
      .eq('inviter_id', req.user.id)
      .eq('status', 'pending')

    const { data: invite, error } = await db
      .from('partner_invitations')
      .insert({
        inviter_id: req.user.id,
        invitee_email: inviteeEmail,
        invitee_nickname: parsed.data.nickname,
        invitee_pronouns: parsed.data.pronouns,
        status: 'pending',
      })
      .select('*')
      .single()

    if (error || !invite) {
      return res.status(500).json({ error: 'Could not send invitation.' })
    }

    // Notify invitee if they already have an account
    const { data: invitee } = await db
      .from('users')
      .select('id')
      .eq('email', inviteeEmail)
      .maybeSingle()

    if (invitee) {
      await db.from('notifications').insert({
        id: uid('nt'),
        user_id: invitee.id,
        text: `${req.user.nickname} invited you to connect on babysteps.!`,
        kind: 'invite',
        route: '/partner',
        read: false,
      })
      emitToUser?.(invitee.id, 'partner:invite', { invite })
      void sendPushToUser({
        userId: invitee.id,
        title: 'New partner invitation',
        body: `${req.user.nickname || req.user.name} invited you to connect on babysteps.!`,
        data: { type: 'invite' },
      })
    }

    // Send real invitation email if SMTP is configured in .env
    const emailResult = await sendPartnerInviteEmail({
      toEmail: inviteeEmail,
      inviteeNickname: parsed.data.nickname,
      inviterName: req.user.nickname || req.user.name,
      inviterEmail: req.user.email,
    })

    return res.status(201).json({ invite, emailSent: emailResult.sent })
  })

  // Cancel my pending outgoing invite
  router.delete('/invite', async (req, res) => {
    const db = getDb()
    await db
      .from('partner_invitations')
      .update({ status: 'cancelled', responded_at: new Date().toISOString() })
      .eq('inviter_id', req.user.id)
      .eq('status', 'pending')
    return res.json({ ok: true })
  })

  // Accept incoming invitation -> creates unique private room pair:<idA>:<idB>
  router.post('/invites/:id/accept', async (req, res) => {
    const db = getDb()
    const myEmail = normalizeEmail(req.user.email)

    const { data: invite } = await db
      .from('partner_invitations')
      .select('*')
      .eq('id', req.params.id)
      .eq('invitee_email', myEmail)
      .eq('status', 'pending')
      .maybeSingle()

    if (!invite) {
      return res.status(404).json({ error: 'Pending invitation not found.' })
    }

    const [myConn, inviterConn] = await Promise.all([
      getPartnerConnection(db, req.user.id),
      getPartnerConnection(db, invite.inviter_id),
    ])
    if (myConn || inviterConn) {
      return res.status(409).json({ error: 'One of the accounts is already connected.' })
    }

    const [userA, userB] = sortPairIds(req.user.id, invite.inviter_id)
    const roomId = buildPairRoomId(userA, userB)

    const { error: connError } = await db.from('partner_connections').insert({
      user_a_id: userA,
      user_b_id: userB,
      room_id: roomId,
    })
    if (connError) {
      return res.status(500).json({ error: 'Could not create partner connection.' })
    }

    await db
      .from('partner_invitations')
      .update({ status: 'accepted', responded_at: new Date().toISOString() })
      .eq('id', invite.id)

    // Share all existing personal goals between the newly connected couple
    await db
      .from('goals')
      .update({ pair_room_id: roomId, visibility: 'shared' })
      .in('owner_user_id', [req.user.id, invite.inviter_id])

    await db.from('notifications').insert({
      id: uid('nt'),
      user_id: invite.inviter_id,
      text: `${req.user.nickname} accepted your partner invitation!`,
      kind: 'invite',
      route: '/partner',
      read: false,
    })

    const conn = await getPartnerConnection(db, req.user.id)
    emitToUser?.(invite.inviter_id, 'partner:connected', { roomId, partnerId: req.user.id })
    emitToUser?.(req.user.id, 'partner:connected', { roomId, partnerId: invite.inviter_id })
    emitToUser?.(invite.inviter_id, 'sync:updated', { scope: 'goals' })
    emitToUser?.(req.user.id, 'sync:updated', { scope: 'goals' })
    void sendPushToUser({
      userId: invite.inviter_id,
      title: 'Partner connected!',
      body: `${req.user.nickname || req.user.name} accepted your invitation on babysteps.!`,
      data: { type: 'partner_connected' },
    })

    return res.json({ ok: true, roomId, partner: conn?.partner ?? null })
  })

  // Decline incoming invitation
  router.post('/invites/:id/decline', async (req, res) => {
    const db = getDb()
    const myEmail = normalizeEmail(req.user.email)
    await db
      .from('partner_invitations')
      .update({ status: 'declined', responded_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('invitee_email', myEmail)
      .eq('status', 'pending')
    return res.json({ ok: true })
  })

  // Disconnect partner
  router.delete('/', async (req, res) => {
    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    if (!conn) return res.json({ ok: true })

    await db.from('partner_connections').delete().eq('id', conn.connection.id)
    await db
      .from('goals')
      .update({ pair_room_id: null })
      .eq('pair_room_id', conn.roomId)
      .eq('is_shared_couple_goal', false)
    emitToPair?.(conn.roomId, 'partner:disconnected', { byUserId: req.user.id }, [
      req.user.id,
      conn.partner?.id,
    ])
    return res.json({ ok: true })
  })

  return router
}
