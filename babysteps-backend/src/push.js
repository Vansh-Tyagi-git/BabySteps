/**
 * Sends background / lock-screen push notifications via the OneSignal REST API
 * using Node 22 built-in fetch() — zero extra npm packages required.
 *
 * Configure these on Render:
 *   ONESIGNAL_APP_ID=<your OneSignal App ID>
 *   ONESIGNAL_REST_API_KEY=<your OneSignal REST API Key>
 *
 * Clients register with `OneSignal.login(userId)` so targeting
 * `include_aliases.external_id = [userId]` wakes up the exact partner phone
 * even when the app is completely closed or swiped away.
 */
let warnedMissing = false

export async function sendPushToUser({ userId, title, body, data = {} }) {
  if (!userId || !title || !body) return { sent: false, reason: 'missing_args' }

  const appId = (process.env.ONESIGNAL_APP_ID ?? '').trim()
  const restKey = (process.env.ONESIGNAL_REST_API_KEY ?? '').trim()
  if (!appId || !restKey) {
    if (!warnedMissing) {
      warnedMissing = true
      // eslint-disable-next-line no-console
      console.log(
        '[push] ONESIGNAL_APP_ID / ONESIGNAL_REST_API_KEY not set — background push notifications disabled.',
      )
    }
    return { sent: false, reason: 'onesignal_not_configured' }
  }

  try {
    const res = await fetch('https://api.onesignal.com/notifications', {
      method: 'POST',
      headers: {
        Authorization: `Key ${restKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        app_id: appId,
        target_channel: 'push',
        include_aliases: {
          external_id: [String(userId)],
        },
        headings: { en: String(title) },
        contents: { en: String(body) },
        data,
        priority: 10,
      }),
    })

    const json = await res.json().catch(() => ({}))
    if (!res.ok) {
      // eslint-disable-next-line no-console
      console.error('[push] OneSignal error:', res.status, json)
      return { sent: false, reason: json?.errors ?? `onesignal_${res.status}` }
    }
    return { sent: true, id: json?.id }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[push] Failed to send OneSignal push:', err?.message ?? err)
    return { sent: false, reason: err?.message ?? 'push_failed' }
  }
}
