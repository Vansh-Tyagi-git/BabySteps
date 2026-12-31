import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { config } from './config.js'

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase()
}

export function sortPairIds(idA, idB) {
  return String(idA) < String(idB) ? [String(idA), String(idB)] : [String(idB), String(idA)]
}

/**
 * Deterministic private chat room ID uniquely derived from the two paired user IDs.
 */
export function buildPairRoomId(idA, idB) {
  const [first, second] = sortPairIds(idA, idB)
  return `pair:${first}:${second}`
}

export function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex')
}

export function signSessionToken(payload) {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: `${config.sessionTtlDays}d`,
  })
}

export function verifySessionToken(token) {
  return jwt.verify(token, config.jwtSecret)
}

export function safeUser(row) {
  if (!row) return null
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    nickname: row.nickname,
    pronouns: row.pronouns ?? 'none',
    avatar: row.avatar ?? '',
    streak: row.streak ?? 0,
    lastActiveDate: row.last_active_date ?? null,
    settings: row.settings ?? {
      defaultVisibility: 'private',
      shareGoals: true,
      shareProgress: true,
      shareTasks: false,
      emailNotifications: true,
      inAppNotifications: true,
      reminders: true,
    },
  }
}

export function uid(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`
}

export async function pruneRoomChatRelay(db, roomId, keep = 200) {
  if (!roomId) return
  try {
    const { data: oldRows, error } = await db
      .from('chat_relay')
      .select('id')
      .eq('room_id', roomId)
      .order('sent_at', { ascending: false })
      .range(keep, keep + 99)

    if (error || !oldRows || oldRows.length === 0) return
    const ids = oldRows.map((r) => r.id)
    await db.from('chat_relay').delete().in('id', ids)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('chat_relay prune error:', err)
  }
}

export async function getPartnerConnection(db, userId) {
  const { data, error } = await db
    .from('partner_connections')
    .select('*')
    .or(`user_a_id.eq.${userId},user_b_id.eq.${userId}`)
    .maybeSingle()

  if (error || !data) return null
  const partnerId = data.user_a_id === userId ? data.user_b_id : data.user_a_id
  const { data: partner } = await db
    .from('users')
    .select('id, email, name, nickname, pronouns, avatar, streak')
    .eq('id', partnerId)
    .maybeSingle()

  return {
    connection: data,
    roomId: data.room_id,
    partner: partner ?? null,
  }
}
