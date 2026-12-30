import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { z } from 'zod'
import { config } from '../config.js'
import { getDb } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import {
  getPartnerConnection,
  normalizeEmail,
  safeUser,
  sha256,
  signSessionToken,
  uid,
} from '../utils.js'

const signupSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(6).max(128),
  deviceLabel: z.string().trim().max(100).optional(),
})

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
  deviceLabel: z.string().trim().max(100).optional(),
})

async function createSession(db, user, deviceLabel = 'Android App') {
  const token = signSessionToken({ sub: user.id, email: user.email })
  const expiresAt = new Date(
    Date.now() + config.sessionTtlDays * 24 * 60 * 60 * 1000,
  ).toISOString()

  const { error } = await db.from('sessions').insert({
    user_id: user.id,
    token_hash: sha256(token),
    device_label: deviceLabel,
    expires_at: expiresAt,
  })
  if (error) throw error
  return { token, expiresAt }
}

export function createAuthRouter() {
  const router = Router()

  router.post('/signup', async (req, res) => {
    const parsed = signupSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' })
    }

    const db = getDb()
    const email = normalizeEmail(parsed.data.email)
    const { data: existing } = await db
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12)
    const nickname = parsed.data.name.split(/\s+/)[0] || parsed.data.name

    const { data: user, error } = await db
      .from('users')
      .insert({
        email,
        password_hash: passwordHash,
        name: parsed.data.name,
        nickname,
      })
      .select('*')
      .single()

    if (error || !user) {
      // eslint-disable-next-line no-console
      console.error('Signup insert error:', error)
      return res.status(500).json({
        error: error?.message
          ? `Could not create account: ${error.message}`
          : 'Could not create account.',
      })
    }

    await db.from('notifications').insert({
      id: uid('nt'),
      user_id: user.id,
      text: 'Welcome to babysteps.! Connect your partner or write your first dream.',
      kind: 'goal',
      route: '/dreams',
      read: false,
    })

    const session = await createSession(db, user, parsed.data.deviceLabel)
    return res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt,
      user: safeUser(user),
      partner: null,
      roomId: null,
    })
  })

  router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid email and password.' })
    }

    const db = getDb()
    const email = normalizeEmail(parsed.data.email)
    const { data: user } = await db
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle()

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const valid = await bcrypt.compare(parsed.data.password, user.password_hash)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const session = await createSession(db, user, parsed.data.deviceLabel)
    const conn = await getPartnerConnection(db, user.id)

    return res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      user: safeUser(user),
      partner: conn?.partner ?? null,
      roomId: conn?.roomId ?? null,
    })
  })

  router.post('/logout', requireAuth, async (req, res) => {
    const db = getDb()
    await db
      .from('sessions')
      .update({ revoked_at: new Date().toISOString() })
      .eq('id', req.sessionId)
    return res.json({ ok: true })
  })

  router.get('/me', requireAuth, async (req, res) => {
    const db = getDb()
    const conn = await getPartnerConnection(db, req.user.id)
    return res.json({
      user: safeUser(req.user),
      partner: conn?.partner ?? null,
      roomId: conn?.roomId ?? null,
    })
  })

  return router
}
