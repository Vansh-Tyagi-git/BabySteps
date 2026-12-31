import http from 'node:http'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { config, validateConfig } from './config.js'
import { createAppVersionRouter } from './routes/appVersion.js'
import { createAuthRouter } from './routes/auth.js'
import { createChatRouter } from './routes/chat.js'
import { createPartnerRouter } from './routes/partner.js'
import { createSyncRouter } from './routes/sync.js'
import { attachSocketServer } from './socket.js'

validateConfig()

const app = express()
app.use(helmet())
app.use(
  cors({
    origin: config.corsOrigins,
  }),
)
app.use(express.json({ limit: '1mb' }))

const httpServer = http.createServer(app)
const { emitToUser, emitToPair, isUserOnline, broadcastChatMessage } =
  attachSocketServer(httpServer)

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'babysteps-backend', time: new Date().toISOString() })
})

app.use('/api/app', createAppVersionRouter())
app.use('/api/auth', createAuthRouter())
app.use('/api/partner', createPartnerRouter({ emitToUser, emitToPair }))
app.use('/api', createSyncRouter({ emitToUser, emitToPair, isUserOnline }))
app.use('/api/chat', createChatRouter({ isUserOnline, broadcastChatMessage }))

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found.' })
})

app.use((err, _req, res, _next) => {
  // eslint-disable-next-line no-console
  console.error('Unhandled error:', err)
  res.status(500).json({ error: 'Internal server error.' })
})

httpServer.listen(config.port, '0.0.0.0', () => {
  // eslint-disable-next-line no-console
  console.log(`babysteps-backend listening on port ${config.port}`)
})
