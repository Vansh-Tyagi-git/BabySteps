import 'dotenv/config'

const rawOrigins = process.env.CORS_ORIGINS ?? '*'

export const config = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigins:
    rawOrigins.trim() === '*'
      ? '*'
      : rawOrigins
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  jwtSecret: process.env.JWT_SECRET ?? '',
  sessionTtlDays: Number(process.env.SESSION_TTL_DAYS ?? 30),
}

export function validateConfig() {
  const missing = []
  if (!config.supabaseUrl) missing.push('SUPABASE_URL')
  if (!config.supabaseServiceRoleKey) missing.push('SUPABASE_SERVICE_ROLE_KEY')
  if (!config.jwtSecret || config.jwtSecret.length < 16) {
    missing.push('JWT_SECRET (min 16 chars)')
  }
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`,
    )
  }
}
