import { getDb } from '../db.js'
import { sha256, verifySessionToken } from '../utils.js'

/**
 * Validates both the signed JWT AND the active session record in Supabase
 * so logging out immediately invalidates the token across REST and Socket.IO.
 */
export async function authenticateToken(token) {
  if (!token) return null
  let payload
  try {
    payload = verifySessionToken(token)
  } catch {
    return null
  }

  const db = getDb()
  const tokenHash = sha256(token)
  const { data: session, error } = await db
    .from('sessions')
    .select('id, user_id, expires_at, revoked_at')
    .eq('token_hash', tokenHash)
    .maybeSingle()

  if (error || !session) return null
  if (session.revoked_at) return null
  if (new Date(session.expires_at).getTime() <= Date.now()) return null
  if (session.user_id !== payload.sub) return null

  const { data: user } = await db
    .from('users')
    .select('*')
    .eq('id', session.user_id)
    .maybeSingle()

  if (!user) return null

  // Best-effort heartbeat
  db.from('sessions')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', session.id)
    .then(() => {})
    .catch(() => {})

  return { user, sessionId: session.id, tokenHash }
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  const auth = await authenticateToken(token)
  if (!auth) {
    return res.status(401).json({ error: 'Unauthorized or session expired.' })
  }
  req.user = auth.user
  req.sessionId = auth.sessionId
  req.token = token
  return next()
}
