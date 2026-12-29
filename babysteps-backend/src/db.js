import { createClient } from '@supabase/supabase-js'
import { config } from './config.js'

let client = null

export function getDb() {
  if (!client) {
    client = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  }
  return client
}
