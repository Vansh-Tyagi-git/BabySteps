import { Server } from 'socket.io'
import { config } from './config.js'
import { getDb } from './db.js'
import { authenticateToken } from './middleware/auth.js'
import { getPartnerConnection, uid } from './utils.js'

/**
 * Sets up Socket.IO with:
 * - Session-backed authentication (same JWT + Supabase session check as REST)
 * - Deterministic private couple room: pair:<sortedIdA>:<sortedIdB>
 * - Online / offline presence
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
  })

  // userId -> Set<socketId> (handles multi-device / reconnecting sockets)
  const onlineSockets = new Map()

  function isUserOnline(userId) {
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
    io.to(`user:${userId}`).emit(event, payload)
  }

  function emitToPair(roomId, event, payload) {
    if (roomId) io.to(roomId).emit(event, payload)
  }

  // Authenticate every socket handshake against Supabase sessions
  io.use(async (socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      (socket.handshake.headers?.authorization ?? '').replace(/^Bearer\s+/i, '')
    const auth = await authenticateToken(token)
    if (!auth) {
      return next(new Error('Unauthorized'))
    }
    socket.data.user = auth.user
    socket.data.sessionId = auth.sessionId
    return next()
  })

  io.on('connection', async (socket) => {
    const user = socket.data.user
    const db = getDb()

    socket.join(`user:${user.id}`)
    addOnlineSocket(user.id, socket.id)

    // Join the couple's unique private room if connected
    let conn = await getPartnerConnection(db, user.id)
    if (conn) {
      socket.join(conn.roomId)
      socket.data.roomId = conn.roomId
      socket.data.partnerId = conn.partner?.id ?? null

      // Tell this socket whether partner is currently online
      if (conn.partner) {
        socket.emit('presence:update', {
          userId: conn.partner.id,
          online: isUserOnline(conn.partner.id),
        })
      }
      // Notify partner that we are now online
      socket.to(conn.roomId).emit('presence:update', {
        userId: user.id,
        online: true,
      })
    }

    // Allow re-joining after accepting an invitation without reconnecting
    socket.on('room:refresh', async () => {
      conn = await getPartnerConnection(db, user.id)
      if (!conn) return
      socket.join(conn.roomId)
      socket.data.roomId = conn.roomId
      socket.data.partnerId = conn.partner?.id ?? null
      socket.emit('room:joined', {
        roomId: conn.roomId,
        partnerOnline: conn.partner ? isUserOnline(conn.partner.id) : false,
      })
      socket.to(conn.roomId).emit('presence:update', {
        userId: user.id,
        online: true,
      })
    })

    // Send a private message to the paired couple room
    socket.on('chat:send', async (payload, ack) => {
      const text = String(payload?.text ?? '').trim()
      if (!text) return ack?.({ ok: false, error: 'Empty message.' })

      const activeConn = await getPartnerConnection(db, user.id)
      if (!activeConn || !activeConn.partner) {
        return ack?.({ ok: false, error: 'No partner connected.' })
      }

      const id = payload?.id ? String(payload.id) : uid('msg')
      const sentAt = new Date().toISOString()
      const partnerOnline = isUserOnline(activeConn.partner.id)
      const deliveredAt = partnerOnline ? sentAt : null

      await db.from('chat_relay').insert({
        id,
        room_id: activeConn.roomId,
        sender_id: user.id,
        recipient_id: activeConn.partner.id,
        body: text,
        sent_at: sentAt,
        delivered_at: deliveredAt,
      })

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

      io.to(activeConn.roomId).emit('chat:message', msg)
      return ack?.({ ok: true, message: msg })
    })

    // Typing indicator
    socket.on('chat:typing', (payload) => {
      const roomId = socket.data.roomId
      if (!roomId) return
      socket.to(roomId).emit('chat:typing', {
        userId: user.id,
        isTyping: Boolean(payload?.isTyping),
      })
    })

    // Read receipts
    socket.on('chat:read', async (payload) => {
      const roomId = socket.data.roomId
      const ids = Array.isArray(payload?.messageIds) ? payload.messageIds.map(String) : []
      if (!roomId || ids.length === 0) return

      const readAt = new Date().toISOString()
      await db
        .from('chat_relay')
        .update({ read_at: readAt, delivered_at: readAt })
        .in('id', ids)
        .eq('room_id', roomId)
        .eq('recipient_id', user.id)

      socket.to(roomId).emit('chat:read', {
        byUserId: user.id,
        messageIds: ids,
        readAt,
      })
    })

    // Message reactions
    socket.on('chat:react', async (payload) => {
      const roomId = socket.data.roomId
      const messageId = String(payload?.messageId ?? '')
      const emoji = payload?.emoji ? String(payload.emoji) : null
      if (!roomId || !messageId) return

      await db
        .from('chat_relay')
        .update({ reaction: emoji })
        .eq('id', messageId)
        .eq('room_id', roomId)

      io.to(roomId).emit('chat:react', {
        messageId,
        emoji,
        byUserId: user.id,
      })
    })

    socket.on('disconnect', () => {
      const wentOffline = removeOnlineSocket(user.id, socket.id)
      if (wentOffline && socket.data.roomId) {
        socket.to(socket.data.roomId).emit('presence:update', {
          userId: user.id,
          online: false,
        })
      }
    })
  })

  return { io, emitToUser, emitToPair, isUserOnline }
}
