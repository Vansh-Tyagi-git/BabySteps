/**
 * Sends real partner invitation emails using the Resend HTTPS API.
 * Uses Node 22 built-in fetch() — no extra npm package required.
 */
export async function sendPartnerInviteEmail({
  toEmail,
  inviteeNickname,
  inviterName,
  inviterEmail,
}) {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim()
  if (!apiKey) {
    // eslint-disable-next-line no-console
    console.log(
      `[mailer] RESEND_API_KEY not set — skipped email to ${toEmail}. Invite is still active in-app.`,
    )
    return { sent: false, reason: 'resend_not_configured' }
  }

  const from =
    (process.env.RESEND_FROM ?? '').trim() || 'babysteps. <onboarding@resend.dev>'
  const appUrl = (process.env.APP_URL ?? '').trim()
  const greetingName = inviteeNickname || 'there'

  const text = [
    `Hi ${greetingName},`,
    '',
    `${inviterName} (${inviterEmail}) invited you to join them on babysteps. — a private space for two people to chase dreams, share goals, and chat together.`,
    '',
    `Open the babysteps. app and create an account (or sign in) with this email (${toEmail}) to accept the invitation.`,
    appUrl ? `App link: ${appUrl}` : '',
    '',
    'Little steps. Big dreams. Us.',
  ]
    .filter(Boolean)
    .join('\n')

  const html = `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#fff9f4; padding:28px; color:#302044;">
    <div style="max-width:480px; margin:0 auto; background:#ffffff; border-radius:24px; padding:28px; border:1px solid #f1e3f2;">
      <h1 style="margin:0 0 8px; font-size:26px; font-weight:900; color:#302044;">
        babysteps<span style="color:#f45b9a;">.</span>
      </h1>
      <p style="margin:0 0 18px; color:#7c6a93; font-size:14px; font-weight:600;">
        Little steps. Big dreams. Us.
      </p>
      <p style="font-size:16px; line-height:1.5; margin:0 0 12px;">
        Hi <strong>${greetingName}</strong>,
      </p>
      <p style="font-size:15px; line-height:1.55; margin:0 0 18px;">
        <strong>${inviterName}</strong> (${inviterEmail}) invited you to connect on <strong>babysteps.</strong> — a private space for the two of you to chase dreams, share goals, and chat together.
      </p>
      <div style="background:#fce4f0; border-radius:16px; padding:14px 16px; font-size:14px; color:#b82b66; font-weight:700;">
        Open babysteps. and create an account (or sign in) with <u>${toEmail}</u> to accept the invitation.
      </div>
      ${
        appUrl
          ? `<p style="margin:20px 0 0; text-align:center;">
               <a href="${appUrl}" style="display:inline-block; background:#f45b9a; color:#ffffff; text-decoration:none; font-weight:800; padding:12px 24px; border-radius:999px;">
                 Open babysteps.
               </a>
             </p>`
          : ''
      }
    </div>
  </div>`

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject: `${inviterName} invited you to babysteps. 💗`,
        text,
        html,
      }),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      // eslint-disable-next-line no-console
      console.error('[mailer] Resend error:', res.status, data)
      return { sent: false, reason: data?.message ?? `resend_${res.status}` }
    }

    // eslint-disable-next-line no-console
    console.log(`[mailer] Sent Resend invite email to ${toEmail} (id=${data?.id})`)
    return { sent: true, id: data?.id }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[mailer] Failed to send Resend email:', err?.message ?? err)
    return { sent: false, reason: err?.message ?? 'send_failed' }
  }
}
