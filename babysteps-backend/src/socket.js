import { Server } from 'socket.io'
import { config } from './config.js'
import { getDb } from './db.js'
import { authenticateToken } from './middleware/auth.js'
import { sendPushToUser } from './push.js'
import { getPartnerConnection, pruneRoomChatRelay, uid } from './utils.js'

/**
 * Sets up Socket.IO with:
 * - Session-backed authentication (same JWT + Supabase session check as REST)
 * - Deterministic private couple room: pair:<sortedIdA>:<sortedIdB>
 * - Online / offline presence (including instant room:joined & presence:check)
 * - Typing indicators
 * - Read receipts
 * - Message reactions
 * - Offline relay buffering in Supabase `chat_relay` until acknowledged
 */
export function attachSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: config.corsOrigins,
      methods: ['GET', 'POST'],
    },
    pingInterval: 20000,
    pingTimeout: 25000,
  })

  // userId -> Set<socketId> (handles multi-device / reconnecting sockets)
  const onlineSockets = new Map()

  function isUserOnline(userId) {
    if (!userId) return false
    const set = onlineSockets.get(userId)
    return Boolean(set && set.size > 0)
  }

  function addOnlineSocket(userId, socketId) {
    if (!onlineSockets.has(userId)) onlineSockets.set(userId, new Set())
    onlineSockets.get(userId).add(socketId)
  }

  function removeOnlineSocket(userId, socketId) {
    const set = onlineSockets.get(userId)
    if (!set) return false
    set.delete(socketId)
    if (set.size === 0) {
      onlineSockets.delete(userId)
      return true // user just went completely offline
    }
    return false
  }

  function emitToUser(userId, event, payload) {
    if (userId) io.to(`user:${userId}`).emit(event, payload)
  }

  function emitToPair(roomId, event, payload, extraUserIds = []) {
    const targets = new Set()
    if (roomId) targets.add(roomId)
    for (const id of extraUserIds) {
      if (id) targets.add(`user:${id}`)
    }
    if (targets.size > 0) {
      io.to([...targets]).emit(event, payload)
    }
  }

  function broadcastChatMessage(msg, partnerId) {
    emitToPair(msg.roomId, 'chat:message', msg, [msg.senderId, partnerId])
  }

  async function ensureRoomContext(socket) {
    const user = socket.data.user
    const db = getDb()
    const conn = await getPartnerConnection(db, user.id)
    if (!conn) {
      socket.data.roomId = null
      socket.data.partnerId = null
      return null
    }
    socket.join(conn.roomId)
    socket.data.roomId = conn.roomId
    socket.data.partnerId = conn.partner?.id ?? null
    return conn
  }

  // Authenticate every socket handshake against Supabase sessions
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.query?.token ||
        (socket.handshake.headers?.authorization ?? '').replace(/^Bearer\s+/i, '')
      const auth = await authenticateToken(token)
      if (!auth) {
        return next(new Error('Unauthorized'))
      }
      socket.data.user = auth.user
      socket.data.sessionId = auth.sessionId
      return next()
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Socket auth error:', err)
      return next(new Error('Authentication error'))
    }
  })

  io.on('connection', async (socket) => {
    const user = socket.data.user
    const db = getDb()

    socket.join(`user:${user.id}`)
    addOnlineSocket(user.id, socket.id)

    // Register all handlers synchronously BEFORE any async DB lookup
    // so early events emitted immediately after connect are never dropped.

    // Allow re-joining after accepting an invitation or opening Chat screen
    socket.on('room:refresh', async () => {
      try {
        const conn = await ensureRoomContext(socket)
        if (!conn) {
          socket.emit('room:joined', { roomId: null, partnerOnline: false })
          return
        }
        const partnerOnline = conn.partner ? isUserOnline(conn.partner.id) : false
        socket.emit('room:joined', {
          roomId: conn.roomId,
          partnerId: conn.partner?.id ?? null,
          partnerOnline,
        })
        if (conn.partner) {
          socket.emit('presence:update', {
            userId: conn.partner.id,
            online: partnerOnline,
          })
          emitToUser(conn.partner.id, 'presence:update', {
            userId: user.id,
            online: true,
          })
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('room:refresh error:', err)
      }
    })

    // Query partner presence on demand
    socket.on('presence:check', async () => {
      try {
        const conn = await ensureRoomContext(socket)
        if (!conn?.partner) return
        socket.emit('presence:update', {
          userId: conn.partner.id,
          online: isUserOnline(conn.partner.id),
        })
      } catch (_) {}
    })

    // Send a private message to the paired couple room
    socket.on('chat:send', async (payload, ack) => {
      try {
        const text = String(payload?.text ?? '').trim()
        if (!text) return ack?.({ ok: false, error: 'Empty message.' })

        const activeConn = await ensureRoomContext(socket)
        if (!activeConn || !activeConn.partner) {
          return ack?.({ ok: false, error: 'No partner connected.' })
        }

        const id = payload?.id ? String(payload.id) : uid('msg')
        const sentAt = new Date().toISOString()
        const partnerOnline = isUserOnline(activeConn.partner.id)
        const deliveredAt = partnerOnline ? sentAt : null

        const { error: insertError } = await db.from('chat_relay').insert({
          id,
          room_id: activeConn.roomId,
          sender_id: user.id,
          recipient_id: activeConn.partner.id,
          body: text,
          sent_at: sentAt,
          delivered_at: deliveredAt,
        })

        // Ignore duplicate ID error (e.g. client retried after reconnect)
        if (insertError && insertError.code !== '23505') {
          // eslint-disable-next-line no-console
          console.error('chat_relay insert error:', insertError)
          return ack?.({ ok: false, error: 'Could not save message.' })
        }

        const msg = {
          id,
          roomId: activeConn.roomId,
          senderId: user.id,
          text,
          at: sentAt,
          seen: false,
          delivered: partnerOnline,
          reaction: null,
        }

        broadcastChatMessage(msg, activeConn.partner.id)
        void pruneRoomChatRelay(db, activeConn.roomId, 200)
        if (!partnerOnline) {
          void sendPushToUser({
            userId: activeConn.partner.id,
            title: user.nickname || user.name || 'Your partner',
            body: text,
            data: { type: 'chat', roomId: activeConn.roomId },
          })
        }
        return ack?.({ ok: true, message: msg })
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('chat:send error:', err)
        return ack?.({ ok: false, error: 'Message failed.' })
      }
    })

    // Typing indicator
    socket.on('chat:typing', async (payload) => {
      try {
        let roomId = socket.data.roomId
        let partnerId = socket.data.partnerId
        if (!roomId || !partnerId) {
          const conn = await ensureRoomContext(socket)
          if (!conn?.partner) return
          roomId = conn.roomId
          partnerId = conn.partner.id
        }
        emitToUser(partnerId, 'chat:typing', {
          userId: user.id,
          isTyping: Boolean(payload?.isTyping),
        })
      } catch (_) {}
    })

    // Read receipts
    socket.on('chat:read', async (payload) => {
      try {
        let roomId = socket.data.roomId
        let partnerId = socket.data.partnerId
        if (!roomId || !partnerId) {
          const conn = await ensureRoomContext(socket)
          if (!conn?.partner) return
          roomId = conn.roomId
          partnerId = conn.partner.id
        }
        const ids = Array.isArray(payload?.messageIds) ? payload.messageIds.map(String) : []
        if (ids.length === 0) return

        const readAt = new Date().toISOString()
        await db
          .from('chat_relay')
          .update({ read_at: readAt, delivered_at: readAt })
          .in('id', ids)
          .eq('room_id', roomId)
          .eq('recipient_id', user.id)

        emitToUser(partnerId, 'chat:read', {
          byUserId: user.id,
          messageIds: ids,
          readAt,
        })
      } catch (_) {}
    })

    // Message reactions
    socket.on('chat:react', async (payload) => {
      try {
        let roomId = socket.data.roomId
        let partnerId = socket.data.partnerId
        if (!roomId || !partnerId) {
          const conn = await ensureRoomContext(socket)
          if (!conn?.partner) return
          roomId = conn.roomId
          partnerId = conn.partner.id
        }
        const messageId = String(payload?.messageId ?? '')
        const emoji = payload?.emoji ? String(payload.emoji) : null
        if (!messageId) return

        await db
          .from('chat_relay')
          .update({ reaction: emoji })
          .eq('id', messageId)
          .eq('room_id', roomId)

        emitToPair(
          roomId,
          'chat:react',
          {
            messageId,
            emoji,
            byUserId: user.id,
          },
          [user.id, partnerId],
        )
      } catch (_) {}
    })

    socket.on('disconnect', () => {
      const wentOffline = removeOnlineSocket(user.id, socket.id)
      if (wentOffline && socket.data.partnerId) {
        emitToUser(socket.data.partnerId, 'presence:update', {
          userId: user.id,
          online: false,
        })
      } else if (wentOffline && socket.data.roomId) {
        socket.to(socket.data.roomId).emit('presence:update', {
          userId: user.id,
          online: false,
        })
      }
    })

    // Join the couple's unique private room if connected and broadcast presence
    try {
      const conn = await ensureRoomContext(socket)
      if (conn?.partner) {
        const partnerOnline = isUserOnline(conn.partner.id)
        socket.emit('room:joined', {
          roomId: conn.roomId,
          partnerId: conn.partner.id,
          partnerOnline,
        })
        socket.emit('presence:update', {
          userId: conn.partner.id,
          online: partnerOnline,
        })
        emitToUser(conn.partner.id, 'presence:update', {
          userId: user.id,
          online: true,
        })
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Socket room join error:', err)
    }
  })

  return { io, emitToUser, emitToPair, isUserOnline, broadcastChatMessage }
}
