# babysteps. — Node.js + Socket.IO + Supabase Backend

Custom backend for **babysteps.** with **zero Firebase dependency**:
- **REST API (Express + Zod)** for auth, sessions, partner invitations, goals, tasks, bets, encouragements, and notifications.
- **Socket.IO** for private couple chat rooms (`pair:<userIdA>:<userIdB>`), online/offline presence, typing indicators, read receipts, reactions, and live sync notifications.
- **Supabase PostgreSQL** stores accounts, active/revoked sessions, invitations, partner connections, essential synced data, and a temporary offline delivery buffer (`chat_relay`).
- **Google Drive (`appDataFolder`)** stores each user's personal chat backups directly from the Flutter app.

## 1. Set up Supabase

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run [supabase/schema.sql](supabase/schema.sql).
3. Copy your **Project URL** and **Service Role key** from **Settings → API**. *(Keep the Service Role key ONLY on this server — never embed it in the Flutter app.)*

## 2. Configure & Run

```powershell
cd babysteps-backend
copy .env.example .env
# Edit .env with SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and a long random JWT_SECRET
npm install
npm run dev
```

Verify with:
```powershell
curl http://localhost:4000/health
```

## 3. Connect from Flutter (Android)

- **Android Emulator:** `http://10.0.2.2:4000`
- **Physical Phone on same Wi-Fi:** `http://<YOUR_PC_LAN_IP>:4000`
- **Production:** Deploy to Railway / Render / Fly.io and use `https://...`

Launch Flutter pointed at your server:
```powershell
cd ..\babysteps_flutter
flutter run --dart-define=API_URL=http://10.0.2.2:4000
```
*(You can also change the backend URL live inside **Settings → Backend & Backup** in the app.)*

## 4. Google Drive Chat Backup Setup

To enable personal Google Drive backup/restore on Android:
1. Create a project in [Google Cloud Console](https://console.cloud.google.com).
2. Enable **Google Drive API**.
3. Configure **OAuth consent screen** and add the scope `https://www.googleapis.com/auth/drive.appdata`.
4. Create an **Android OAuth 2.0 Client ID** with package name `com.example.babysteps_app` and your debug/release SHA-1 fingerprint.

## REST Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `POST` | `/api/auth/signup` | Create account + session |
| `POST` | `/api/auth/login` | Login + create session |
| `POST` | `/api/auth/logout` | Revoke session token |
| `GET` | `/api/auth/me` | Current user + partner + room ID |
| `GET` | `/api/partner/invites` | Outgoing & incoming pending invites |
| `POST` | `/api/partner/invite` | Send partner invite by email |
| `DELETE` | `/api/partner/invite` | Cancel outgoing invite |
| `POST` | `/api/partner/invites/:id/accept` | Accept invite & create `pair:` room |
| `POST` | `/api/partner/invites/:id/decline` | Decline invite |
| `DELETE` | `/api/partner` | Disconnect partner |
| `GET` | `/api/sync` | Full snapshot of user & shared data |
| `PATCH` | `/api/profile` | Update profile |
| `PATCH` | `/api/settings` | Update privacy/notification settings |
| `POST` | `/api/goals` / `DELETE /api/goals/:id` | Upsert/delete goals |
| `POST` | `/api/tasks` / `DELETE /api/tasks/:id` | Upsert/delete tasks |
| `POST` | `/api/bets` / `PATCH /api/bets/:id` | Create/update friendly challenges |
| `POST` | `/api/encouragements` | Send partner cheer |
| `GET` | `/api/chat/pending` | Catch up offline messages |
| `POST` | `/api/chat/ack` | Acknowledge delivered messages |

## Socket.IO Events

- Handshake auth: `{ auth: { token: "<jwt>" } }`
- `chat:send` → `{ id?, text }` (ack returns saved message)
- `chat:message` ← `{ id, roomId, senderId, text, at, seen, delivered, reaction }`
- `chat:typing` ↔ `{ userId?, isTyping }`
- `chat:read` ↔ `{ messageIds, byUserId?, readAt? }`
- `chat:react` ↔ `{ messageId, emoji, byUserId? }`
- `presence:update` ← `{ userId, online }`
- `sync:updated` ← `{ scope }` (`goals`, `bets`, `encouragements`)
- `partner:invite`, `partner:connected`, `partner:disconnected`, `room:refresh`
