import { Router } from 'express'
import { z } from 'zod'
import { getDb } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { getPartnerConnection } from '../utils.js'

const ackSchema = z.object({
  messageIds: z.array(z.string().min(1)).min(1).max(200),
})

/**
 * Ephemeral chat relay endpoints.
 * Real-time messaging flows through Socket.IO; Google Drive stores each user's
 * personal chat backup. These endpoints only catch up messages sent while offline.
 */
export function createChatRouter() {
  const router = Router()
  router.use(requireAuth)

  router.get('/pending', async (req, res) => {
    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    if (!conn) return res.json({ messages: [], roomId: null })

    const { data, error } = await db
      .from('chat_relay')
      .select('id, room_id, sender_id, recipient_id, body, reaction, sent_at, delivered_at, read_at')
      .eq('room_id', conn.roomId)
      .order('sent_at', { ascending: true })
      .limit(200)

    if (error) return res.status(500).json({ error: 'Could not load pending messages.' })

    return res.json({
      roomId: conn.roomId,
      messages: (data ?? []).map((m) => ({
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
