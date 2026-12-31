import { Router } from 'express'
import { z } from 'zod'
import { getDb } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { sendPushToUser } from '../push.js'
import { getPartnerConnection, pruneRoomChatRelay, uid } from '../utils.js'

const ackSchema = z.object({
  messageIds: z.array(z.string().min(1)).min(1).max(200),
})

const sendSchema = z.object({
  id: z.string().min(1).max(120).optional(),
  text: z.string().trim().min(1).max(4000),
})

/**
 * Ephemeral chat relay endpoints.
 * Real-time messaging flows through Socket.IO; Google Drive stores each user's
 * personal chat backup. POST /send also acts as a reliable REST fallback when
 * a mobile client's WebSocket briefly disconnects.
 */
export function createChatRouter({ isUserOnline, broadcastChatMessage } = {}) {
  const router = Router()
  router.use(requireAuth)

  router.get('/pending', async (req, res) => {
    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    if (!conn) return res.json({ messages: [], roomId: null, partnerOnline: false })

    const { data, error } = await db
      .from('chat_relay')
      .select('id, room_id, sender_id, recipient_id, body, reaction, sent_at, delivered_at, read_at')
      .eq('room_id', conn.roomId)
      .order('sent_at', { ascending: false })
      .limit(200)

    if (error) return res.status(500).json({ error: 'Could not load pending messages.' })

    const latestAsc = (data ?? []).reverse()

    return res.json({
      roomId: conn.roomId,
      partnerOnline: conn.partner ? Boolean(isUserOnline?.(conn.partner.id)) : false,
      messages: latestAsc.map((m) => ({
        id: m.id,
        roomId: m.room_id,
        from: m.sender_id === req.user.id ? 'me' : 'partner',
        senderId: m.sender_id,
        text: m.body,
        reaction: m.reaction,
        at: m.sent_at,
        seen: Boolean(m.read_at),
        delivered: Boolean(m.delivered_at),
      })),
    })
  })

  router.post('/send', async (req, res) => {
    const parsed = sendSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid message.' })
    }

    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    if (!conn || !conn.partner) {
      return res.status(400).json({ error: 'No partner connected.' })
    }

    const id = parsed.data.id ?? uid('msg')
    const sentAt = new Date().toISOString()
    const partnerOnline = Boolean(isUserOnline?.(conn.partner.id))
    const deliveredAt = partnerOnline ? sentAt : null

    const { error } = await db.from('chat_relay').insert({
      id,
      room_id: conn.roomId,
      sender_id: req.user.id,
      recipient_id: conn.partner.id,
      body: parsed.data.text,
      sent_at: sentAt,
      delivered_at: deliveredAt,
    })

    if (error && error.code !== '23505') {
      // eslint-disable-next-line no-console
      console.error('REST chat send error:', error)
      return res.status(500).json({ error: 'Could not send message.' })
    }

    const msg = {
      id,
      roomId: conn.roomId,
      senderId: req.user.id,
      text: parsed.data.text,
      at: sentAt,
      seen: false,
      delivered: partnerOnline,
      reaction: null,
    }

    broadcastChatMessage?.(msg, conn.partner.id)
    void pruneRoomChatRelay(db, conn.roomId, 200)
    if (!partnerOnline) {
      void sendPushToUser({
        userId: conn.partner.id,
        title: req.user.nickname || req.user.name || 'Your partner',
        body: parsed.data.text,
        data: { type: 'chat', roomId: conn.roomId },
      })
    }
    return res.status(201).json({ ok: true, message: msg, partnerOnline })
  })

  router.post('/ack', async (req, res) => {
    const parsed = ackSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'Invalid messageIds.' })

    const db = getDb()
    const now = new Date().toISOString()
    await db
      .from('chat_relay')
      .update({ delivered_at: now })
      .in('id', parsed.data.messageIds)
      .eq('recipient_id', req.user.id)
      .is('delivered_at', null)

    return res.json({ ok: true })
  })

  return router
}
